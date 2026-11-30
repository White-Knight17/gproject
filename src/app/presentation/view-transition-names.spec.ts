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
  const target = new RegExp(`::view-transition-(old|new)\\(${name}\\)`);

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
});
