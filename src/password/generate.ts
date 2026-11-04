import {
  CHARACTER_SETS,
  CHARSETS,
  CharacterSet,
  LENGTH_MAX,
  LENGTH_MIN,
} from './charsets';
import { RandomBytes, SecureRandomUnavailableError } from './secureRandom';

export interface PasswordOptions {
  length: number;
  sets: readonly CharacterSet[];
}

/** Upper bound on rejection-sampling retries; expected retries are < 1. */
const MAX_ATTEMPTS = 64;

/**
 * Uniform integer in [0, n) without modulo bias. Draws 32 bits and rejects
 * values >= the largest multiple of n below 2^32, so every result has exactly
 * the same number of accepted inputs.
 */
export function randomIndex(n: number, randomBytes: RandomBytes): number {
  if (!Number.isInteger(n) || n <= 0 || n > 2 ** 32) {
    throw new RangeError(`Invalid range: ${n}`);
  }
  const limit = Math.floor(2 ** 32 / n) * n;
  const buf = new Uint8Array(4);
  const view = new DataView(buf.buffer);
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    randomBytes(buf);
    const x = view.getUint32(0); // big-endian unsigned 32-bit
    if (x < limit) {
      return x % n;
    }
  }
  throw new SecureRandomUnavailableError('Rejection sampling did not finish');
}

/**
 * Generates a password containing at least one character from every selected
 * set; the remaining characters are drawn uniformly from the union of the
 * selected sets, and the result is shuffled so guaranteed characters are not
 * in predictable positions.
 *
 * Throws RangeError for invalid options and SecureRandomUnavailableError if the
 * random source fails. Never falls back to a weaker source.
 */
export function generatePassword(
  { length, sets }: PasswordOptions,
  randomBytes: RandomBytes,
): string {
  if (!Number.isInteger(length) || length < LENGTH_MIN || length > LENGTH_MAX) {
    throw new RangeError(
      `Length must be between ${LENGTH_MIN} and ${LENGTH_MAX}.`,
    );
  }
  // Keep a stable order regardless of how the caller listed the sets.
  const selected = CHARACTER_SETS.filter(s => sets.includes(s));
  if (selected.length === 0) {
    throw new RangeError('Select at least one character type.');
  }
  if (selected.length > length) {
    throw new RangeError('Length is shorter than the number of types.');
  }

  const pool = selected.map(s => CHARSETS[s]).join('');
  const chars: string[] = selected.map(s => {
    const set = CHARSETS[s];
    return set[randomIndex(set.length, randomBytes)];
  });
  while (chars.length < length) {
    chars.push(pool[randomIndex(pool.length, randomBytes)]);
  }
  // Fisher–Yates shuffle using the same unbiased index source.
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1, randomBytes);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

/**
 * Nominal entropy in bits, assuming a uniform CSPRNG and an attacker who knows
 * the settings. Ignores the small (< 0.5 bit) reduction from guaranteeing one
 * character per set. Not meaningful for passwords the user edits by hand.
 */
export function nominalEntropyBits(
  length: number,
  sets: readonly CharacterSet[],
): number {
  const poolSize = CHARACTER_SETS.filter(s => sets.includes(s)).reduce(
    (n, s) => n + CHARSETS[s].length,
    0,
  );
  return poolSize > 0 ? length * Math.log2(poolSize) : 0;
}
