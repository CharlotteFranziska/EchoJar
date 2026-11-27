export type MemoryType = 'photo' | 'text';

/** Eine Erinnerung im Glas. Die Feldnamen sind so gespeichert – nicht umbenennen. */
export type Memory = {
  id: string;
  type: MemoryType;
  /** Bei 'photo': lokale Datei-URI. Bei 'text': leer. */
  uri?: string;
  /** Bei 'text': der Inhalt. Bei 'photo': optionale Bildunterschrift. */
  text?: string;
  /** Kurzer Titel – das Wort, das in der Kugel leuchtet. */
  label: string;
  createdAt: number;
};

/** Was der Editor zurückgibt: eine Erinnerung ohne ID und Zeitstempel. */
export type MemoryDraft = {
  type: MemoryType;
  uri?: string;
  text: string;
  label: string;
};

export type Profile = {
  name: string;
  createdAt: number;
};
