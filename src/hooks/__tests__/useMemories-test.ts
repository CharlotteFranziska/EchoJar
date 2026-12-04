import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { Memory } from '../../types';
import { useMemories } from '../useMemories';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);
jest.mock('expo-file-system', () => require('../../test/fakeFileSystem'));

const stored: Memory = {
  id: 'a',
  type: 'text',
  text: 'Das Meer im Sommer',
  label: 'Meer',
  createdAt: 1_700_000_000_000,
};

async function storedMemories(): Promise<Memory[]> {
  return JSON.parse((await AsyncStorage.getItem('echojar:memories')) ?? '[]');
}

async function renderLoaded() {
  const hook = await renderHook(() => useMemories());
  await waitFor(() => expect(hook.result.current.loaded).toBe(true));
  return hook;
}

beforeEach(async () => {
  await AsyncStorage.clear();
  await AsyncStorage.setItem('echojar:memories', JSON.stringify([stored]));
});

describe('useMemories', () => {
  it('lädt die gespeicherten Erinnerungen', async () => {
    const { result } = await renderLoaded();
    expect(result.current.memories).toEqual([stored]);
  });

  it('legt eine neue Erinnerung an und speichert sie', async () => {
    const { result } = await renderLoaded();

    await act(async () => {
      result.current.add({ type: 'text', text: 'Omas Kuchen', label: 'Oma' });
    });

    expect(result.current.memories.map((m) => m.label)).toEqual(['Meer', 'Oma']);
    await waitFor(async () => expect(await storedMemories()).toHaveLength(2));
  });

  it('ändert Inhalt, behält aber ID und Datum', async () => {
    const { result } = await renderLoaded();

    await act(async () => {
      result.current.update('a', { type: 'text', text: 'Die Ostsee', label: 'Ostsee' });
    });

    expect(result.current.memories).toEqual([
      { ...stored, text: 'Die Ostsee', label: 'Ostsee', uri: undefined },
    ]);
  });

  it('löscht eine Erinnerung', async () => {
    const { result } = await renderLoaded();

    await act(async () => {
      result.current.remove('a');
    });

    expect(result.current.memories).toEqual([]);
    await waitFor(async () => expect(await storedMemories()).toEqual([]));
  });

  it('übernimmt beim Wiederherstellen nur Erinnerungen, die noch fehlen', async () => {
    const { result } = await renderLoaded();
    const fresh: Memory = { ...stored, id: 'b', label: 'Neu' };

    let added = -1;
    await act(async () => {
      added = result.current.restore([stored, fresh]);
    });

    expect(added).toBe(1);
    expect(result.current.memories.map((m) => m.id)).toEqual(['a', 'b']);
  });
});
