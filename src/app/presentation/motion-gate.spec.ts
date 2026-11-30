import { readFileSync } from 'node:fs';

/**
 * Source-level assertion, and deliberately so: the gate is a stylesheet rule that
 * hides a component's animating parts while `data-motion="pending"` is on the
 * host, and no test DOM computes an Angular component's encapsulated styles.
 *
 * The artifact under test is the shared partial's text, read from the repository
 * root, in the same spirit as `view-transition-names.spec.ts`.
 */

const gateStyles = readFileSync(`${process.cwd()}/src/app/presentation/motion-gate.css`, 'utf8');

describe('motion gate', () => {
  it('hides the marked parts only while the entrance is pending', () => {
    expect(gateStyles).toMatch(
      /:host\(\[data-motion=['"]pending['"]\]\)\s*\.motion-gate\s*\{[^}]*opacity:\s*0/,
    );
    // Nothing outside the pending state may hide content: the attribute is
    // published by JavaScript only, so markup alone never hides a thing.
    expect(gateStyles.replace(/\/\*[\s\S]*?\*\//g, '')).not.toMatch(/data-motion=['"]animated/);
    expect(gateStyles.replace(/\/\*[\s\S]*?\*\//g, '')).not.toMatch(/data-motion=['"]still/);
  });
});
