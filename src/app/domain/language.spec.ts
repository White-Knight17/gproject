import { isLanguage, isTheme, otherLanguage, otherTheme, resolveText } from './language';
import type { LocalizedText } from './models';

describe('resolveText', () => {
  const text: LocalizedText = { en: 'Programme', es: 'Programa' };

  it('returns the English copy for en', () => {
    expect(resolveText(text, 'en')).toBe('Programme');
  });

  it('returns the Spanish copy for es', () => {
    expect(resolveText(text, 'es')).toBe('Programa');
  });
});

describe('otherLanguage', () => {
  it('turns en into es', () => {
    expect(otherLanguage('en')).toBe('es');
  });

  it('turns es into en', () => {
    expect(otherLanguage('es')).toBe('en');
  });
});

describe('otherTheme', () => {
  it('turns dark into light', () => {
    expect(otherTheme('dark')).toBe('light');
  });

  it('turns light into dark', () => {
    expect(otherTheme('light')).toBe('dark');
  });
});

describe('isTheme', () => {
  const accepted: readonly string[] = ['dark', 'light'];

  for (const value of accepted) {
    it(`accepts ${value}`, () => {
      expect(isTheme(value)).toBe(true);
    });
  }

  const rejected: readonly unknown[] = [
    'Dark',
    'dark ',
    'night',
    '',
    'LIGHT',
    0,
    null,
    undefined,
    {},
    [],
  ];

  for (const value of rejected) {
    it(`rejects ${JSON.stringify(value) ?? String(value)}`, () => {
      expect(isTheme(value)).toBe(false);
    });
  }
});

describe('isLanguage', () => {
  const accepted: readonly string[] = ['en', 'es'];

  for (const value of accepted) {
    it(`accepts ${value}`, () => {
      expect(isLanguage(value)).toBe(true);
    });
  }

  const rejected: readonly unknown[] = ['EN', 'Es', 'es-AR', 'fr', '', 1, null, undefined, {}, []];

  for (const value of rejected) {
    it(`rejects ${JSON.stringify(value) ?? String(value)}`, () => {
      expect(isLanguage(value)).toBe(false);
    });
  }
});
