import type { Language, LocalizedText, Theme } from './models';

/** Picks the copy of the active language. */
export function resolveText(text: LocalizedText, language: Language): string {
  return text[language];
}

/** The language the toggle switches to. */
export function otherLanguage(language: Language): Language {
  return language === 'en' ? 'es' : 'en';
}

/** The theme the toggle switches to. */
export function otherTheme(theme: Theme): Theme {
  return theme === 'dark' ? 'light' : 'dark';
}

/** Guards a value read back from storage before it is trusted as a theme. */
export function isTheme(value: unknown): value is Theme {
  return value === 'dark' || value === 'light';
}

/** Guards a value read back from storage before it is trusted as a language. */
export function isLanguage(value: unknown): value is Language {
  return value === 'en' || value === 'es';
}
