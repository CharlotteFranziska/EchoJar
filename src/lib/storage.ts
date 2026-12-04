import AsyncStorage from '@react-native-async-storage/async-storage';
import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';
import type { Memory, Profile } from '../types';

const PROFILE_KEY = 'echojar:profile';
const MEMORIES_KEY = 'echojar:memories';
const MEDIA_DIR = 'erinnerungen';

/** Schlüssel aus der Zeit, als die App noch „Hexenflasche“ hieß. */
const LEGACY_KEYS: Record<string, string> = {
  [PROFILE_KEY]: 'hexenflasche:profile',
  [MEMORIES_KEY]: 'hexenflasche:items',
};

export function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Liest einen Wert und übernimmt dabei einmalig Daten unter dem alten
 * Schlüssel. Ohne diesen Schritt wären nach der Umbenennung alle bisherigen
 * Erinnerungen auf dem Gerät unsichtbar.
 */
async function readJson(key: string): Promise<unknown> {
  const raw = await AsyncStorage.getItem(key);
  if (raw) return JSON.parse(raw);

  const legacyKey = LEGACY_KEYS[key];
  const legacyRaw = legacyKey ? await AsyncStorage.getItem(legacyKey) : null;
  if (!legacyRaw) return null;

  await AsyncStorage.setItem(key, legacyRaw);
  await AsyncStorage.removeItem(legacyKey);
  return JSON.parse(legacyRaw);
}

/* ---------- Profil ---------- */

export async function loadProfile(): Promise<Profile | null> {
  try {
    return (await readJson(PROFILE_KEY)) as Profile | null;
  } catch {
    return null;
  }
}

export async function saveProfile(profile: Profile): Promise<void> {
  await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

/* ---------- Erinnerungen ---------- */

export async function loadMemories(): Promise<Memory[]> {
  try {
    const stored = await readJson(MEMORIES_KEY);
    return Array.isArray(stored) ? (stored as Memory[]) : [];
  } catch {
    return [];
  }
}

export async function saveMemories(memories: Memory[]): Promise<void> {
  await AsyncStorage.setItem(MEMORIES_KEY, JSON.stringify(memories));
}

/* ---------- Bilder ---------- */

function mediaDir(): Directory {
  const dir = new Directory(Paths.document, MEDIA_DIR);
  if (!dir.exists) dir.create({ intermediates: true });
  return dir;
}

function imageExtension(uri: string): string {
  return (uri.split('?')[0].match(/\.(\w{3,4})$/)?.[1] ?? 'jpg').toLowerCase();
}

/**
 * Kopiert ein ausgewähltes Bild in den App-Speicher. Die URI aus dem Picker
 * zeigt in den Cache und kann vom System jederzeit gelöscht werden.
 * Schlägt das Kopieren fehl, wird die Original-URI zurückgegeben.
 * Im Browser gibt es kein Dateisystem; dort ist das Bild schon eine Data-URL.
 */
export function persistImage(sourceUri: string, id: string): string {
  if (Platform.OS === 'web') return sourceUri;
  try {
    const source = new File(sourceUri);
    const target = new File(mediaDir(), `${id}.${imageExtension(sourceUri)}`);
    if (target.exists) target.delete();
    source.copy(target);
    return target.uri;
  } catch {
    return sourceUri;
  }
}

export function deleteImage(uri?: string): void {
  if (!uri || !uri.includes(MEDIA_DIR)) return;
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    // Datei ist schon weg – kein Grund, das Löschen der Erinnerung zu blockieren.
  }
}

/* ---------- Sicherung ---------- */

const BACKUP_APP_ID = 'echojar';
const LEGACY_BACKUP_APP_ID = 'hexenflasche';

/** Eine Erinnerung in der Sicherungsdatei: das Bild reist als Base64 mit. */
type BackupMemory = Omit<Memory, 'uri'> & { imageBase64?: string; imageExt?: string };

type Backup = {
  app: typeof BACKUP_APP_ID | typeof LEGACY_BACKUP_APP_ID;
  version: 1;
  exportedAt: number;
  profile: Profile | null;
  items: BackupMemory[];
};

function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function packMemory(memory: Memory): Promise<BackupMemory> {
  const { uri, ...rest } = memory;
  if (memory.type !== 'photo' || !uri) return rest;
  try {
    const file = new File(uri);
    if (!file.exists) return rest;
    return { ...rest, imageBase64: await file.base64(), imageExt: imageExtension(uri) };
  } catch {
    // Bild nicht lesbar – die Erinnerung wird ohne Bild gesichert.
    return rest;
  }
}

function unpackMemory(entry: BackupMemory): Memory {
  const { imageBase64, imageExt, ...memory } = entry;
  if (memory.type !== 'photo' || !imageBase64) return memory;
  try {
    const target = new File(mediaDir(), `${memory.id}.${imageExt ?? 'jpg'}`);
    if (!target.exists) {
      target.create();
      target.write(base64ToBytes(imageBase64));
    }
    return { ...memory, uri: target.uri };
  } catch {
    // Bild ließ sich nicht schreiben – die Erinnerung bleibt ohne Bild erhalten.
    return memory;
  }
}

/**
 * Baut eine eigenständige Sicherungsdatei (JSON) im Cache und gibt sie zurück.
 * Bilder werden als Base64 eingebettet, damit eine einzige Datei reicht.
 */
export async function buildBackupFile(profile: Profile | null, memories: Memory[]): Promise<File> {
  const backup: Backup = {
    app: BACKUP_APP_ID,
    version: 1,
    exportedAt: Date.now(),
    profile,
    // Der Feldname „items“ bleibt, damit ältere Sicherungen lesbar sind.
    items: await Promise.all(memories.map(packMemory)),
  };

  const date = new Date().toISOString().slice(0, 10);
  const target = new File(Paths.cache, `echojar-sicherung-${date}.json`);
  if (target.exists) target.delete();
  target.create();
  target.write(JSON.stringify(backup));
  return target;
}

/**
 * Liest eine Sicherungsdatei und legt eingebettete Bilder wieder im
 * App-Verzeichnis ab. Wirft bei einer Datei, die keine Sicherung ist.
 */
export async function readBackupFile(uri: string): Promise<Memory[]> {
  const parsed = JSON.parse(await new File(uri).text()) as Partial<Backup>;
  const isOurs = parsed?.app === BACKUP_APP_ID || parsed?.app === LEGACY_BACKUP_APP_ID;
  if (!isOurs || !Array.isArray(parsed.items)) {
    throw new Error('keine EchoJar-Sicherung');
  }
  return parsed.items.map(unpackMemory);
}
