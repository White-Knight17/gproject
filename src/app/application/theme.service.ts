import { Injectable, computed, signal } from '@angular/core';
import type { Signal } from '@angular/core';
import { isTheme, otherTheme } from '../domain/language';
import type { Theme } from '../domain/models';
import { STORAGE_KEYS, documentRoot, readStoredText, writeStoredText } from './browser';

/**
 * Owns the active theme.
 *
 * The initial value is read from the same storage key the pre-paint script in
 * `index.html` uses, so the service and the first paint always agree. Storage and
 * document access are guarded: without them the service still constructs on dark.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly current = signal<Theme>(readStoredText(STORAGE_KEYS.theme, isTheme) ?? 'dark');

  readonly theme: Signal<Theme> = this.current.asReadonly();

  readonly isLight: Signal<boolean> = computed(() => this.current() === 'light');

  constructor() {
    this.paint(this.current());
  }

  setTheme(theme: Theme): void {
    this.current.set(theme);
    writeStoredText(STORAGE_KEYS.theme, theme);
    this.paint(theme);
  }

  toggle(): void {
    this.setTheme(otherTheme(this.current()));
  }

  private paint(theme: Theme): void {
    documentRoot()?.setAttribute('data-theme', theme);
  }
}
