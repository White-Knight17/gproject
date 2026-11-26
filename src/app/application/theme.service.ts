import { Injectable, computed, signal } from '@angular/core';
import type { Signal } from '@angular/core';
import { isTheme, otherTheme } from '../domain/language';
import type { Theme } from '../domain/models';
import { STORAGE_KEYS, documentRoot, readStoredText, writeStoredText } from './browser';

/** Where the circular reveal of a theme change starts, in viewport pixels. */
export interface ThemeRevealOrigin {
  readonly x: number;
  readonly y: number;
}

/** A document that may expose the View Transitions API. */
type RevealDocument = Document & {
  startViewTransition?: (update: () => void) => unknown;
};

const REVEAL_X = '--theme-reveal-x';
const REVEAL_Y = '--theme-reveal-y';
const REVEAL_RADIUS = '--theme-reveal-radius';

/**
 * Owns the active theme.
 *
 * The initial value is read from the same storage key the pre-paint script in
 * `index.html` uses, so the service and the first paint always agree. Storage and
 * document access are guarded: without them the service still constructs on dark.
 *
 * A change paints through the View Transitions API when the platform offers it:
 * the new theme is revealed as a circle that opens from the toggle. The radius is
 * measured to the farthest viewport corner, so the reveal never stalls at an edge,
 * and reduced motion switches instantly instead.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly current = signal<Theme>(readStoredText(STORAGE_KEYS.theme, isTheme) ?? 'dark');

  readonly theme: Signal<Theme> = this.current.asReadonly();

  readonly isLight: Signal<boolean> = computed(() => this.current() === 'light');

  constructor() {
    this.paint(this.current());
  }

  setTheme(theme: Theme, origin?: ThemeRevealOrigin): void {
    if (theme === this.current()) {
      return;
    }

    const doc = this.revealDocument();

    if (!doc || this.prefersReducedMotion() || typeof doc.startViewTransition !== 'function') {
      this.commit(theme);
      return;
    }

    this.stageReveal(doc, origin);
    doc.startViewTransition(() => this.commit(theme));
  }

  toggle(origin?: ThemeRevealOrigin): void {
    this.setTheme(otherTheme(this.current()), origin);
  }

  /** Applies the theme to the signal, to storage and to the document. */
  private commit(theme: Theme): void {
    this.current.set(theme);
    writeStoredText(STORAGE_KEYS.theme, theme);
    this.paint(theme);
  }

  private paint(theme: Theme): void {
    documentRoot()?.setAttribute('data-theme', theme);
  }

  private revealDocument(): RevealDocument | null {
    const doc = documentRoot()?.ownerDocument;
    return (doc as RevealDocument | undefined) ?? null;
  }

  private prefersReducedMotion(): boolean {
    const view = documentRoot()?.ownerDocument.defaultView;
    return view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  }

  /**
   * Publishes the circle's centre and radius as custom properties. They must be on
   * the document element before the transition snapshots the page, because the
   * `::view-transition-new(root)` pseudo-element reads them.
   */
  private stageReveal(doc: RevealDocument, origin?: ThemeRevealOrigin): void {
    const root = doc.documentElement;
    const view = doc.defaultView;
    const width = view?.innerWidth ?? root.clientWidth;
    const height = view?.innerHeight ?? root.clientHeight;

    const x = origin?.x ?? width / 2;
    const y = origin?.y ?? 0;
    const radius = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));

    root.style.setProperty(REVEAL_X, `${Math.round(x)}px`);
    root.style.setProperty(REVEAL_Y, `${Math.round(y)}px`);
    root.style.setProperty(REVEAL_RADIUS, `${Math.ceil(radius)}px`);
  }
}
