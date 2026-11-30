import { readFileSync } from 'node:fs';

/**
 * Source-level assertions, and deliberately so.
 *
 * A `view-transition-name` contract is not mountable: the stylesheet rules target
 * document-level pseudo-elements that no test DOM can compute. The artifact under
 * test is therefore the stylesheet text itself, read from the repository root.
 */

function readStylesheet(path: string): string {
  return readFileSync(`${process.cwd()}/${path}`, 'utf8');
}

const globalStyles = readStylesheet('src/styles.css');
const shellStyles = readStylesheet('src/app/app.css');
const motionSource = readStylesheet('src/app/presentation/motion.ts');

interface CssRule {
  readonly selector: string;
  readonly body: string;
}

/** Every brace-delimited rule of a stylesheet, nested blocks unwrapped. */
function rulesOf(source: string): CssRule[] {
  const rules: CssRule[] = [];
  const pattern = /([^{}]+)\{([^{}]*)\}/g;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(source)) !== null) {
    rules.push({ selector: match[1].trim(), body: match[2].trim() });
  }

  return rules;
}

function rulesFor(source: string, name: string): CssRule[] {
  const target = new RegExp(`::view-transition-(old|new|group|image-pair)\\(${name}\\)`);

  return rulesOf(source).filter((rule) => target.test(rule.selector));
}

function declarationsOf(rules: readonly CssRule[]): string {
  return rules.map((rule) => rule.body).join('\n');
}

describe('view-transition names', () => {
  it('turns the routed page through its own name, never through `root`', () => {
    const pageRules = rulesFor(globalStyles, 'page');
    const page = declarationsOf(pageRules);

    expect(pageRules.length).toBeGreaterThan(0);
    expect(page).toContain('var(--page-in');
    expect(page).toContain('var(--page-out');
    expect(page).toContain('--motion-page');
    expect(page).toContain('--motion-ease');
    // The theme circle belongs to `root` alone.
    expect(page).not.toContain('theme-reveal');
  });

  it('keeps the theme circle on `root` only, so a navigation never replays it', () => {
    const rootRules = rulesFor(globalStyles, 'root');
    const root = declarationsOf(rootRules);

    expect(rootRules.length).toBeGreaterThan(0);
    expect(root).toContain('var(--theme-reveal-animation');
    expect(root).not.toContain('page-turn');
    // Unset by default: only `ThemeService` publishes the name for its snapshot.
    expect(globalStyles).toMatch(/--theme-reveal-animation:\s*none/);
  });

  it('names the routed page in the shell and never names `root` anywhere', () => {
    expect(shellStyles).toMatch(/view-transition-name:\s*page/);
    expect(globalStyles).not.toMatch(/view-transition-name:/);
    expect(shellStyles).not.toMatch(/view-transition-name:\s*root/);
  });

  it('keeps a route change under the reading budget of ~520 ms', () => {
    const match = /--motion-page:\s*(\d+)ms/.exec(globalStyles);

    expect(match).not.toBeNull();
    expect(Number(match?.[1])).toBeLessThan(520);
  });

  it('turns nothing at all under reduced motion or an explicit still request', () => {
    const afterKeyframes = globalStyles.slice(globalStyles.indexOf('@keyframes page-turn-in'));

    expect(afterKeyframes).toMatch(
      /@media \(prefers-reduced-motion: reduce\)[\s\S]*--page-in:\s*none/,
    );
    expect(afterKeyframes).toMatch(
      /@media \(prefers-reduced-motion: reduce\)[\s\S]*--page-out:\s*none/,
    );
    expect(afterKeyframes).toMatch(/:root\[data-motion='still'\][\s\S]*--page-in:\s*none/);
    expect(afterKeyframes).toMatch(/:root\[data-motion='still'\][\s\S]*--page-out:\s*none/);
  });

  it("gives every `app-<slug>` morph the page turn's own timing, so it composes with it", () => {
    const family = globalStyles.match(/::view-transition-group\(\*\)\s*\{([^}]*)\}/);

    expect(family).not.toBeNull();
    expect(family?.[1]).toContain('var(--motion-page)');
    expect(family?.[1]).toContain('var(--motion-ease)');
    // The morph never borrows the theme circle's surface or its keyframes.
    expect(family?.[1]).not.toContain('theme-reveal');
    expect(globalStyles).not.toMatch(/::view-transition-group\(app-/);
  });

  it('sweeps the curtain through the `curtain` name and nothing else', () => {
    const curtainRules = rulesFor(globalStyles, 'curtain');
    const curtain = declarationsOf(curtainRules);

    expect(curtainRules.length).toBeGreaterThan(0);
    expect(curtain).toContain('var(--curtain-sweep');
    expect(curtain).toMatch(/animation-fill-mode:\s*both/);
    expect(globalStyles).toMatch(/@keyframes curtain-sweep/);
    // Painted on the group box: the band needs no pixels from the page, so it can
    // never cover reading, and the element itself stays invisible.
    expect(curtain).toContain('background:');
    // Armed only by `RouteCurtain`, `none` otherwise — a theme change sees `none`.
    expect(globalStyles).toMatch(/--curtain-sweep:\s*none/);
    expect(globalStyles).not.toMatch(/--curtain-sweep:\s*curtain-sweep/);
    expect(motionSource).toContain('RouteCurtain');
  });

  it('names the curtain once, in the shell alone', () => {
    const shellCurtain = shellStyles.match(/view-transition-name:\s*curtain/g) ?? [];
    const shellPage = shellStyles.match(/view-transition-name:\s*page/g) ?? [];

    expect(shellCurtain).toHaveLength(1);
    expect(shellPage).toHaveLength(1);
    expect(shellStyles).toMatch(/\.curtain[\s\S]*?opacity:\s*0/);
    expect(readStylesheet('src/app/app.html')).toMatch(/class="curtain"/);
    expect(globalStyles).not.toMatch(/view-transition-name:/);
  });

  it('keeps the curtain off under reduced motion and the still state', () => {
    const afterKeyframes = globalStyles.slice(globalStyles.indexOf('@keyframes page-turn-in'));

    expect(afterKeyframes).toMatch(
      /@media \(prefers-reduced-motion: reduce\)[\s\S]*--curtain-sweep:\s*none/,
    );
    expect(afterKeyframes).toMatch(/:root\[data-motion='still'\][\s\S]*--curtain-sweep:\s*none/);
  });

  it('states every surface and its owner in one contract, so a fifth name cannot slip in', () => {
    for (const source of [motionSource, globalStyles]) {
      expect(source).toContain('`root`');
      expect(source).toContain('`page`');
      expect(source).toContain('`app-<slug>`');
      expect(source).toContain('`curtain`');
    }
  });
});
