import AsyncStorage from '@react-native-async-storage/async-storage';
import { Directory, File, Paths } from 'expo-file-system';
import type { BottleItem, Profile } from './types';

const PROFILE_KEY = 'hexenflasche:profile';
const ITEMS_KEY = 'hexenflasche:items';
const MEDIA_DIR = 'erinnerungen';

export function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

/* ---------- Profil ---------- */

export async function loadProfile(): Promise<Profile | null> {
  try {
    const raw = await AsyncStorage.getItem(PROFILE_KEY);
    return raw ? (JSON.parse(raw) as Profile) : null;
  } catch {
    return null;
  }
}

export async function saveProfile(profile: Profile): Promise<void> {
  await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

/* ---------- Eintraege ---------- */

export async function loadItems(): Promise<BottleItem[]> {
  try {
    const raw = await AsyncStorage.getItem(ITEMS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as BottleItem[]) : [];
  } catch {
    return [];
  }
}

export async function saveItems(items: BottleItem[]): Promise<void> {
  await AsyncStorage.setItem(ITEMS_KEY, JSON.stringify(items));
}

/* ---------- Bilder ---------- */

function mediaDir(): Directory {
  const dir = new Directory(Paths.document, MEDIA_DIR);
  if (!dir.exists) dir.create({ intermediates: true });
  return dir;
}

/**
 * Kopiert ein ausgewaehltes Bild in den App-Speicher. Die URI aus dem Picker
 * zeigt in den Cache und kann vom System jederzeit geloescht werden.
 * Schlaegt das Kopieren fehl, wird die Original-URI zurueckgegeben.
 */
export function persistImage(sourceUri: string, id: string): string {
  try {
    const ext = (sourceUri.split('?')[0].match(/\.(\w{3,4})$/)?.[1] ?? 'jpg').toLowerCase();
    const source = new File(sourceUri);
    const target = new File(mediaDir(), `${id}.${ext}`);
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
    // Datei ist schon weg - kein Grund, das Loeschen des Eintrags zu blockieren.
  }
}

/* ---------- Sicherung ---------- */

/** Ein Eintrag in der Sicherungsdatei: das Bild reist als Base64 mit. */
type BackupItem = Omit<BottleItem, 'uri'> & { imageBase64?: string; imageExt?: string };

type Backup = {
  app: 'hexenflasche';
  version: 1;
  exportedAt: number;
  profile: Profile | null;
  items: BackupItem[];
};

function imageExt(uri: string): string {
  return (uri.split('?')[0].match(/\.(\w{3,4})$/)?.[1] ?? 'jpg').toLowerCase();
}

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function base64ToBytes(b64: string): Uint8Array {
  if (typeof globalThis.atob === 'function') {
    const binary = globalThis.atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }
  // Fallback ohne atob (aeltere Umgebungen).
  const clean = b64.replace(/[^A-Za-z0-9+/]/g, '');
  const out = new Uint8Array(Math.floor((clean.length * 3) / 4));
  let o = 0;
  for (let i = 0; i + 1 < clean.length; i += 4) {
    const n =
      (B64.indexOf(clean[i]) << 18) |
      (B64.indexOf(clean[i + 1]) << 12) |
      ((B64.indexOf(clean[i + 2]) & 63) << 6) |
      (B64.indexOf(clean[i + 3]) & 63);
    out[o++] = (n >> 16) & 255;
    if (clean[i + 2] !== undefined) out[o++] = (n >> 8) & 255;
    if (clean[i + 3] !== undefined) out[o++] = n & 255;
  }
  return out.subarray(0, o);
}

/**
 * Baut eine eigenstaendige Sicherungsdatei (JSON) im Cache und gibt sie zurueck.
 * Bilder werden als Base64 eingebettet, damit eine einzige Datei reicht.
 */
export async function buildBackupFile(profile: Profile | null, items: BottleItem[]): Promise<File> {
  const packed: BackupItem[] = [];
  for (const item of items) {
    const { uri, ...rest } = item;
    if (item.type === 'photo' && uri) {
      try {
        const file = new File(uri);
        if (file.exists) {
          packed.push({ ...rest, imageBase64: await file.base64(), imageExt: imageExt(uri) });
          continue;
        }
      } catch {
        // Bild nicht lesbar - der Eintrag wird ohne Bild gesichert.
      }
    }
    packed.push(rest);
  }

  const backup: Backup = {
    app: 'hexenflasche',
    version: 1,
    exportedAt: Date.now(),
    profile,
    items: packed,
  };

  const stamp = new Date().toISOString().slice(0, 10);
  const target = new File(Paths.cache, `hexenflasche-sicherung-${stamp}.json`);
  if (target.exists) target.delete();
  target.create();
  target.write(JSON.stringify(backup));
  return target;
}

/**
 * Liest eine Sicherungsdatei und legt eingebettete Bilder wieder im
 * App-Verzeichnis ab. Wirft bei einer Datei, die keine Sicherung ist.
 */
export async function readBackupFile(uri: string): Promise<BottleItem[]> {
  const raw = await new File(uri).text();
  const parsed = JSON.parse(raw) as Partial<Backup>;
  if (parsed?.app !== 'hexenflasche' || !Array.isArray(parsed.items)) {
    throw new Error('keine Hexenflaschen-Sicherung');
  }

  return parsed.items.map((entry) => {
    const { imageBase64, imageExt: ext, ...item } = entry;
    let uri_: string | undefined;
    if (item.type === 'photo' && imageBase64) {
      try {
        const target = new File(mediaDir(), `${item.id}.${ext ?? 'jpg'}`);
        if (!target.exists) {
          target.create();
          target.write(base64ToBytes(imageBase64));
        }
        uri_ = target.uri;
      } catch {
        // Bild liess sich nicht schreiben - Eintrag bleibt ohne Bild erhalten.
      }
    }
    return { ...item, uri: uri_ } as BottleItem;
  });
}

