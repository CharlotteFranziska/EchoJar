export type ItemType = 'photo' | 'text';

export type BottleItem = {
  id: string;
  type: ItemType;
  /** Bei 'photo': lokale Datei-URI. Bei 'text': leer. */
  uri?: string;
  /** Bei 'text': der Inhalt. Bei 'photo': optionale Bildunterschrift. */
  text?: string;
  /** Kurzer Titel / Wort, das im Glas leuchtet. */
  label: string;
  createdAt: number;
};

export type Profile = {
  name: string;
  createdAt: number;
};
