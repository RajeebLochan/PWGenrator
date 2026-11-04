import { LENGTH_MAX, LENGTH_MIN } from './charsets';

export type LengthResult =
  | { ok: true; value: number }
  | { ok: false; error: string };

/**
 * The single validation path for the length field. Accepts only whole decimal
 * numbers (surrounding whitespace allowed) inside [LENGTH_MIN, LENGTH_MAX].
 * Rejects '', '12abc', '12.9', '-5', '0x10', '1e2', full-width digits, etc.
 */
export function parseLength(raw: string): LengthResult {
  const trimmed = raw.trim();
  if (trimmed === '') {
    return { ok: false, error: 'Enter a length.' };
  }
  if (!/^[0-9]+$/.test(trimmed)) {
    return { ok: false, error: 'Use whole numbers only.' };
  }
  const value = Number(trimmed);
  if (value < LENGTH_MIN || value > LENGTH_MAX) {
    return {
      ok: false,
      error: `Choose between ${LENGTH_MIN} and ${LENGTH_MAX} characters.`,
    };
  }
  return { ok: true, value };
}
