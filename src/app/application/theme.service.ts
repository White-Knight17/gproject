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

/** The transition object the platform hands back, as far as this service uses it. */
type RevealTransition =
  | { readonly ready?: Promise<unknown>; readonly finished?: Promise<unknown> }
  | null
  | undefined;

const REVEAL_X = '--theme-reveal-x';
const REVEAL_Y = '--theme-reveal-y';
const REVEAL_RADIUS = '--theme-reveal-radius';
/** The circle's own geometry: meaningless again once the snapshot is gone. */
const REVEAL_GEOMETRY = [REVEAL_X, REVEAL_Y, REVEAL_RADIUS] as const;
/** The custom property that arms the `theme-reveal` keyframes on `root`. */
const REVEAL_ANIMATION = '--theme-reveal-animation';
/** The keyframes name `styles.css` animates when this property is set. */
const REVEAL_KEYFRAMES = 'theme-reveal';
/** The route-transition names, muted while the circle opens (they are `none`). */
const PAGE_ANIMATIONS = ['--page-in', '--page-out'] as const;
const NO_ANIMATION = 'none';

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
 *
 * The circle owns the `root` name, and nothing else does: while it runs, the
 * route transition's keyframes are muted (`--page-in` / `--page-out: none`) and
 * `--theme-reveal-animation` names the circle. Both are released when the
 * transition finishes, so a later navigation turns the page and leaves `root`
 * still. `presentation/motion.ts` states the whole contract.
 *
 * Only one circle can be open: a second request while a transition is in flight
 * (a double click on the toggle, a click during a navigation) is dropped instead
 * of stacking a snapshot on top of the running one. Whatever the outcome —
 * settled, rejected, or a platform that hands back no promise at all — the
 * staging properties and the guard are released together.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly current = signal<Theme>(readStoredText(STORAGE_KEYS.theme, isTheme) ?? 'dark');

  readonly theme: Signal<Theme> = this.current.asReadonly();

  readonly isLight: Signal<boolean> = computed(() => this.current() === 'light');

  /** Token of the circle that is open right now, or `null` when none is. */
  private revealToken: number | null = null;

  /** Ids handed out to reveals, so a late platform callback cannot clear a newer one. */
  private revealSequence = 0;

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

    if (this.revealToken !== null) {
      return;
    }

    const token = ++this.revealSequence;
    this.revealToken = token;
    this.stageReveal(doc, origin);

    let transition: unknown;

    try {
      transition = doc.startViewTransition(() => this.commit(theme));
    } catch {
      // A platform that refuses the snapshot must not cost the theme change, nor
      // leave the surfaces armed and the toggle dead for the rest of the session.
      this.commit(theme);
      this.release(doc, token);
      return;
    }

    this.releaseWhenSettled(doc, token, transition);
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
   * Publishes the circle's centre, radius and keyframes name as custom
   * properties. They must be on the document element before the transition
   * snapshots the page, because the `::view-transition-new(root)` pseudo-element
   * reads them.
   *
   * The two route-transition names are muted in the same breath: the routed page
   * is a named element too, and a theme change must not turn it.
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
    root.style.setProperty(REVEAL_ANIMATION, REVEAL_KEYFRAMES);

    for (const property of PAGE_ANIMATIONS) {
      root.style.setProperty(property, NO_ANIMATION);
    }
  }

  /**
   * Hands the two view-transition surfaces back once the circle is over.
   *
   * A platform without a `finished` promise (a stub, an old engine) is released
   * immediately: there is nothing to wait for, and leaving the properties armed
   * would mute the next route change. A platform whose `ready` rejects — the
   * snapshot itself failed — is released the same way, even when `finished` says
   * nothing, because an armed surface with no animation behind it is worse than
   * no animation at all.
   */
  private releaseWhenSettled(doc: RevealDocument, token: number, transition: unknown): void {
    const handle = transition as RevealTransition;
    const finished = handle?.finished;
    const ready = handle?.ready;

    if (finished === undefined) {
      this.release(doc, token);
      return;
    }

    const clear = (): void => this.release(doc, token);

    finished.then(clear, clear);

    if (ready !== undefined) {
      ready.catch(clear);
    }
  }

  /**
   * Releases everything the circle staged, once — and only for the circle it
   * belongs to, so a platform callback that arrives after a newer reveal started
   * cannot strip that newer reveal's properties.
   */
  private release(doc: RevealDocument, token: number): void {
    if (this.revealToken !== token) {
      return;
    }

    this.revealToken = null;

    const style = doc.documentElement.style;

    for (const property of [...REVEAL_GEOMETRY, REVEAL_ANIMATION, ...PAGE_ANIMATIONS]) {
      style.removeProperty(property);
    }
  }
}
