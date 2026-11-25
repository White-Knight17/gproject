export interface Wordmark {
  readonly lead: string;
  readonly dot: string;
  readonly tail: string;
}

const SEPARATOR = '·';

/**
 * Splits a suite wordmark at its interpunct so the dot can carry its own colour
 * without the template having to know the brand by heart.
 */
export function splitWordmark(name: string): Wordmark {
  const index = name.indexOf(SEPARATOR);

  if (index < 0) {
    return { lead: name, dot: '', tail: '' };
  }

  return {
    lead: name.slice(0, index),
    dot: SEPARATOR,
    tail: name.slice(index + SEPARATOR.length),
  };
}
