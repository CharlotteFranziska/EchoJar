import AsyncStorage from '@react-native-async-storage/async-storage';
import { fakeFiles } from '../../test/fakeFileSystem';
import type { Memory } from '../../types';
import {
  buildBackupFile,
  loadMemories,
  loadProfile,
  readBackupFile,
  saveMemories,
} from '../storage';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);
jest.mock('expo-file-system', () => require('../../test/fakeFileSystem'));

const textMemory: Memory = {
  id: 'text-1',
  type: 'text',
  text: 'Der erste Schnee',
  label: 'Schnee',
  createdAt: 1_700_000_000_000,
};

const photoUri = 'file:///documents/erinnerungen/photo-1.jpg';
const photoMemory: Memory = {
  id: 'photo-1',
  type: 'photo',
  uri: photoUri,
  text: 'Ramen mit Freunden',
  label: 'Ramen',
  createdAt: 1_700_000_100_000,
};

beforeEach(async () => {
  await AsyncStorage.clear();
  fakeFiles.clear();
});

describe('Übernahme alter Daten (Hexenflasche → EchoJar)', () => {
  it('übernimmt Erinnerungen unter dem alten Schlüssel und räumt ihn auf', async () => {
    await AsyncStorage.setItem('hexenflasche:items', JSON.stringify([textMemory]));

    expect(await loadMemories()).toEqual([textMemory]);
    expect(await AsyncStorage.getItem('echojar:memories')).toBe(JSON.stringify([textMemory]));
    expect(await AsyncStorage.getItem('hexenflasche:items')).toBeNull();
  });

  it('übernimmt auch das Profil', async () => {
    const profile = { name: 'Charly', createdAt: 1 };
    await AsyncStorage.setItem('hexenflasche:profile', JSON.stringify(profile));

    expect(await loadProfile()).toEqual(profile);
    expect(await AsyncStorage.getItem('hexenflasche:profile')).toBeNull();
  });

  it('bevorzugt neue Daten und lässt alte dann unberührt', async () => {
    await saveMemories([textMemory]);
    await AsyncStorage.setItem('hexenflasche:items', JSON.stringify([photoMemory]));

    expect(await loadMemories()).toEqual([textMemory]);
  });

  it('liefert eine leere Liste, wenn nichts gespeichert ist', async () => {
    expect(await loadMemories()).toEqual([]);
    expect(await loadProfile()).toBeNull();
  });

  it('liefert eine leere Liste statt abzustürzen, wenn der Speicher kaputt ist', async () => {
    await AsyncStorage.setItem('echojar:memories', '{kein json');
    expect(await loadMemories()).toEqual([]);
  });
});

describe('Sicherung', () => {
  const photoBytes = new Uint8Array([0xff, 0xd8, 0xff, 0x00, 0x42]);

  it('stellt Worte und Bilder aus einer Sicherung wieder her', async () => {
    fakeFiles.put(photoUri, photoBytes);
    const backup = await buildBackupFile({ name: 'Charly', createdAt: 1 }, [
      textMemory,
      photoMemory,
    ]);

    // Neues Handy: nur die Sicherungsdatei ist noch da.
    const backupContent = fakeFiles.get(backup.uri)!;
    fakeFiles.clear();
    fakeFiles.put(backup.uri, backupContent);

    const restored = await readBackupFile(backup.uri);

    expect(restored).toEqual([textMemory, photoMemory]);
    expect(fakeFiles.get(photoUri)).toEqual(photoBytes);
  });

  it('sichert eine Erinnerung ohne Bild, wenn die Bilddatei fehlt', async () => {
    const backup = await buildBackupFile(null, [photoMemory]);
    const [restored] = await readBackupFile(backup.uri);

    expect(restored.label).toBe('Ramen');
    expect(restored.uri).toBeUndefined();
  });

  it('liest Sicherungen aus der Zeit vor der Umbenennung', async () => {
    const legacyUri = 'file:///cache/alt.json';
    fakeFiles.put(
      legacyUri,
      JSON.stringify({ app: 'hexenflasche', version: 1, profile: null, items: [textMemory] })
    );

    expect(await readBackupFile(legacyUri)).toEqual([textMemory]);
  });

  it('lehnt Dateien ab, die keine Sicherung sind', async () => {
    const foreignUri = 'file:///cache/fremd.json';
    fakeFiles.put(foreignUri, JSON.stringify({ hello: 'world' }));

    await expect(readBackupFile(foreignUri)).rejects.toThrow('keine EchoJar-Sicherung');
  });
});
