/**
 * Ein Dateisystem im Arbeitsspeicher als Ersatz für expo-file-system in Tests.
 * Bildet nur die Teile der API nach, die src/lib/storage.ts benutzt.
 */

const files = new Map<string, string | Uint8Array>();

type Parent = string | { uri: string };

function uriOf(parent: Parent): string {
  return typeof parent === 'string' ? parent : parent.uri;
}

export class File {
  readonly uri: string;

  constructor(parent: Parent, name?: string) {
    this.uri = name ? `${uriOf(parent)}/${name}` : uriOf(parent);
  }

  get exists(): boolean {
    return files.has(this.uri);
  }

  create(): void {
    files.set(this.uri, '');
  }

  delete(): void {
    files.delete(this.uri);
  }

  write(content: string | Uint8Array): void {
    files.set(this.uri, content);
  }

  copy(target: File): void {
    files.set(target.uri, files.get(this.uri) ?? '');
  }

  async text(): Promise<string> {
    const content = files.get(this.uri);
    if (content === undefined) throw new Error(`Datei fehlt: ${this.uri}`);
    return typeof content === 'string' ? content : Buffer.from(content).toString('utf8');
  }

  async base64(): Promise<string> {
    return Buffer.from(files.get(this.uri) ?? '').toString('base64');
  }
}

export class Directory {
  readonly uri: string;
  readonly exists = true;

  constructor(parent: Parent, name: string) {
    this.uri = `${uriOf(parent)}/${name}`;
  }

  create(): void {}
}

export const Paths = { document: 'file:///documents', cache: 'file:///cache' };

/** Nur für Tests: direkter Zugriff auf den Inhalt. */
export const fakeFiles = {
  put(uri: string, content: string | Uint8Array) {
    files.set(uri, content);
  },
  get(uri: string) {
    return files.get(uri);
  },
  clear() {
    files.clear();
  },
};
