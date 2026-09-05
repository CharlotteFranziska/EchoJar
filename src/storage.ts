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

