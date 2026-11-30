import { readFileSync } from 'node:fs';

/**
 * A source-level assertion, and deliberately so.
 *
 * anime.js is ~34 kB of engine, and the initial bundle has a budget the owner
 * watches: it once grew by exactly that much because a shell module imported the
 * engine for one animation. No test DOM can prove what a build will put in the
 * first chunk, but the input to that decision is the static import graph — so the
 * graph itself is the artifact under test.
 *
 * The walk starts at `src/main.ts` and follows *static* imports and re-exports
 * only. A lazy route is a dynamic `import('…')`, which is a separate chunk by
 * construction and is therefore not followed: the engine belongs to those chunks.
 */

const SOURCE_ROOT = `${process.cwd()}`;
const ENTRY = 'src/main.ts';

/** `import … from 'x'`, `import 'x'` and `export … from 'x'`, but never `import('x')`. */
const STATIC_SPECIFIER =
  /(?:^|\n)\s*(?:import|export)\s+(?:type\s+)?(?:[^'"]*?\sfrom\s+)?['"]([^'"]+)['"]/g;

interface ModuleGraph {
  readonly modules: readonly string[];
  readonly engineImports: readonly string[];
}

function readSource(path: string): string | null {
  try {
    return readFileSync(`${SOURCE_ROOT}/${path}`, 'utf8');
  } catch {
    return null;
  }
}

function specifiersOf(source: string): string[] {
  const specifiers: string[] = [];
  STATIC_SPECIFIER.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = STATIC_SPECIFIER.exec(source)) !== null) {
    specifiers.push(match[1]);
  }

  return specifiers;
}

/** The repository-relative module a relative specifier resolves to, or `null`. */
function resolveModule(from: string, specifier: string): string | null {
  const segments: string[] = [];

  for (const segment of `${from.slice(0, from.lastIndexOf('/'))}/${specifier}`.split('/')) {
    if (segment === '' || segment === '.') {
      continue;
    }
    if (segment === '..') {
      segments.pop();
      continue;
    }
    segments.push(segment);
  }

  const joined = segments.join('/');

  return (
    [`${joined}.ts`, `${joined}/index.ts`, joined].find(
      (candidate) => readSource(candidate) !== null,
    ) ?? null
  );
}

function walk(entry: string): ModuleGraph {
  const modules: string[] = [];
  const engineImports: string[] = [];
  const pending = [entry];

  while (pending.length > 0) {
    const path = pending.pop() as string;

    if (modules.includes(path)) {
      continue;
    }

    modules.push(path);

    for (const specifier of specifiersOf(readSource(path) ?? '')) {
      if (specifier.startsWith('animejs')) {
        engineImports.push(`${path} → ${specifier}`);
        continue;
      }

      if (!specifier.startsWith('.')) {
        continue;
      }

      const resolved = resolveModule(path, specifier);

      if (resolved !== null) {
        pending.push(resolved);
      }
    }
  }

  return { modules, engineImports };
}

describe('initial bundle', () => {
  const graph = walk(ENTRY);

  it('never lets a module the shell loads import anime.js, because the engine is 34 kB of the first paint', () => {
    expect(graph.engineImports).toEqual([]);
  });

  it('leaves the engine to the lazy pages: the shell reaches the tokens, never the motion surface', () => {
    // The walk has to be worth something: it must reach the shell's own modules…
    expect(graph.modules).toContain('src/app/presentation/motion-tokens.ts');
    expect(graph.modules).toContain('src/app/presentation/route-curtain.ts');
    expect(graph.modules.length).toBeGreaterThan(8);
    // …and stop before the one module that is the engine's single front door.
    expect(graph.modules).not.toContain('src/app/presentation/motion.ts');
  });
});
