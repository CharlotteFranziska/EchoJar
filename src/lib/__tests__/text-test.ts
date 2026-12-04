import { plural, shortenForOrb } from '../text';

describe('plural', () => {
  it('nimmt bei genau eins die Einzahl', () => {
    expect(plural(1, 'Eine Erinnerung', '# Erinnerungen')).toBe('Eine Erinnerung');
  });

  it('setzt sonst die Anzahl in die Mehrzahl ein', () => {
    expect(plural(3, 'Eine Erinnerung', '# Erinnerungen')).toBe('3 Erinnerungen');
    expect(plural(0, 'Eine Erinnerung', '# Erinnerungen')).toBe('0 Erinnerungen');
  });
});

describe('shortenForOrb', () => {
  it('lässt kurze Titel unverändert', () => {
    expect(shortenForOrb('Sommer am See', false)).toBe('Sommer am See');
  });

  it('nimmt höchstens drei Wörter', () => {
    expect(shortenForOrb('ein zwei drei vier', false)).toBe('ein zwei drei');
  });

  it('kürzt sehr lange Wörter mit Auslassungszeichen', () => {
    expect(shortenForOrb('Donaudampfschifffahrt', false)).toBe('Donaudam…');
  });

  it('zeigt in kleinen Kugeln nur das erste, ggf. gekürzte Wort', () => {
    expect(shortenForOrb('Meer und Sand', true)).toBe('Meer');
    expect(shortenForOrb('Sonnenaufgang', true)).toBe('Sonn…');
  });

  it('kommt mit Leerzeichen und leerem Text zurecht', () => {
    expect(shortenForOrb('   ', false)).toBe('');
    expect(shortenForOrb('  Oma  ', true)).toBe('Oma');
  });
});
