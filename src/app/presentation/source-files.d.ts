/**
 * The narrow slice of Node the source-level stylesheet assertions need
 * (`view-transition-names.spec.ts`).
 *
 * A `view-transition-name` contract spans two stylesheets whose rules target
 * document-level pseudo-elements, so no test DOM can compute them: the file text
 * is the artifact under test. `tsconfig.spec.json` limits the ambient types to
 * `vitest/globals`, and the tests already run on Node, so the two declarations
 * are spelled out here instead of pulling in all of `@types/node`.
 */

declare module 'node:fs' {
  export function readFileSync(path: string, encoding: 'utf8'): string;
}

declare const process: { cwd(): string };
