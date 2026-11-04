/**
 * Fills `out` with cryptographically secure random bytes or throws.
 * Injected into the generator so it can be replaced in tests.
 */
export type RandomBytes = (out: Uint8Array) => void;

export class SecureRandomUnavailableError extends Error {
  readonly cause?: unknown;

  constructor(cause?: unknown) {
    super('Secure random number generator unavailable.');
    this.name = 'SecureRandomUnavailableError';
    this.cause = cause;
  }
}

type CryptoLike = { getRandomValues?: (array: Uint8Array) => Uint8Array };

/**
 * Production source: `crypto.getRandomValues`, installed by
 * `import 'react-native-get-random-values'` (first line of index.js), which is
 * backed by SecRandomCopyBytes on iOS and java.security.SecureRandom on Android.
 *
 * There is deliberately no fallback: if the API is missing or fails, generation
 * fails and no password is shown.
 */
export const secureRandomBytes: RandomBytes = out => {
  const c = (globalThis as { crypto?: CryptoLike }).crypto;
  if (typeof c?.getRandomValues !== 'function') {
    throw new SecureRandomUnavailableError('crypto.getRandomValues is missing');
  }
  try {
    c.getRandomValues(out);
  } catch (e) {
    throw new SecureRandomUnavailableError(e);
  }
};
