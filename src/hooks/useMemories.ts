import { useCallback, useEffect, useState } from 'react';
import { deleteImage, loadMemories, makeId, persistImage, saveMemories } from '../lib/storage';
import type { Memory, MemoryDraft } from '../types';

/**
 * Alle Erinnerungen samt Speichern auf dem Gerät.
 *
 * Die Funktionen ändern nur den Zustand; ein Effekt schreibt jede Änderung
 * anschließend in den Speicher. So kann keine Änderung vergessen werden.
 */
export function useMemories() {
  const [memories, setMemories] = useState<Memory[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    loadMemories().then((stored) => {
      setMemories(stored);
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (loaded) saveMemories(memories).catch(() => {});
  }, [memories, loaded]);

  const add = useCallback((draft: MemoryDraft) => {
    const id = makeId();
    const memory: Memory = {
      ...draft,
      id,
      uri: draft.uri ? persistImage(draft.uri, id) : undefined,
      createdAt: Date.now(),
    };
    setMemories((current) => [...current, memory]);
  }, []);

  const update = useCallback(
    (id: string, draft: MemoryDraft) => {
      const previous = memories.find((m) => m.id === id);
      if (!previous) return;

      let uri = previous.uri;
      if (draft.uri && draft.uri !== previous.uri) {
        deleteImage(previous.uri);
        uri = persistImage(draft.uri, id);
      }
      setMemories((current) => current.map((m) => (m.id === id ? { ...m, ...draft, uri } : m)));
    },
    [memories]
  );

  const remove = useCallback(
    (id: string) => {
      deleteImage(memories.find((m) => m.id === id)?.uri);
      setMemories((current) => current.filter((m) => m.id !== id));
    },
    [memories]
  );

  /** Legt Erinnerungen aus einer Sicherung dazu; vorhandene bleiben unberührt. */
  const restore = useCallback(
    (restored: Memory[]): number => {
      const knownIds = new Set(memories.map((m) => m.id));
      const added = restored.filter((m) => m?.id && !knownIds.has(m.id));
      if (added.length) setMemories((current) => [...current, ...added]);
      return added.length;
    },
    [memories]
  );

  return { memories, loaded, add, update, remove, restore };
}
