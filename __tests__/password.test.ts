/* eslint-disable no-bitwise -- deterministic test byte streams */
import {
  CHARACTER_SETS,
  CHARSETS,
  CharacterSet,
} from '../src/password/charsets';
import {
  generatePassword,
  nominalEntropyBits,
  randomIndex,
} from '../src/password/generate';
import {
  RandomBytes,
  SecureRandomUnavailableError,
  secureRandomBytes,
} from '../src/password/secureRandom';
import { parseLength } from '../src/password/validation';

/** Deterministic byte stream for tests only (xorshift32; NOT a CSPRNG). */
function testBytes(seed: number): RandomBytes {
  let s = seed >>> 0 || 1;
  return out => {
    for (let i = 0; i < out.length; i++) {
      s ^= s << 13;
      s >>>= 0;
      s ^= s >>> 17;
      s ^= s << 5;
      s >>>= 0;
      out[i] = s & 0xff;
    }
  };
}
/** Plays back a fixed byte list. */
function scripted(bytes: number[]): RandomBytes {
  let i = 0;
  return out => {
    for (let k = 0; k < out.length; k++) {
      out[k] = bytes[i++ % bytes.length];
    }
  };
}
const be32 = (x: number) => [
  x >>> 24,
  (x >>> 16) & 255,
  (x >>> 8) & 255,
  x & 255,
];
const combos: CharacterSet[][] = Array.from({ length: 15 }, (_, i) =>
  CHARACTER_SETS.filter((__, bit) => (i + 1) & (1 << bit)),
);

describe('parseLength', () => {
  test.each([
    ['', false],
    ['   ', false],
    ['abc', false],
    ['12abc', false],
    ['12.9', false],
    ['-5', false],
    ['0', false],
    ['0x10', false],
    ['1e2', false],
    ['１２', false],
    ['7', false],
    ['65', false],
    ['999999999999', false],
    ['8', true],
    [' 16 ', true],
    ['64', true],
  ])('%j -> ok=%s', (raw, ok) => {
    expect(parseLength(raw).ok).toBe(ok);
  });

  test('returns the parsed value', () => {
    expect(parseLength(' 20 ')).toEqual({ ok: true, value: 20 });
  });
});

describe('randomIndex', () => {
  test('rejects draws at or above the largest multiple of n (no modulo bias)', () => {
    const n = 91;
    const limit = Math.floor(2 ** 32 / n) * n;
    expect(randomIndex(n, scripted([...be32(limit), ...be32(5)]))).toBe(5);
    expect(randomIndex(n, scripted(be32(limit - 1)))).toBe((limit - 1) % n);
  });

  test('accepted 32-bit values map to every index equally often', () => {
    // Exhaustive check of the same construction scaled to 8 bits.
    const n = 91;
    const limit = Math.floor(256 / n) * n;
    const counts = new Array(n).fill(0);
    for (let b = 0; b < limit; b++) {
      counts[b % n]++;
    }
    expect(new Set(counts)).toEqual(new Set([2]));
  });

  test('fails closed when the source never yields an acceptable value', () => {
    expect(() => randomIndex(91, scripted([255, 255, 255, 255]))).toThrow(
      SecureRandomUnavailableError,
    );
  });

  test('rejects invalid ranges', () => {
    expect(() => randomIndex(0, testBytes(1))).toThrow(RangeError);
    expect(() => randomIndex(1.5, testBytes(1))).toThrow(RangeError);
  });
});

describe('generatePassword', () => {
  test.each(combos.map(c => [c.join('+'), c]))(
    '%s: exact length, only selected characters, every selected type present',
    (_name, sets) => {
      const pool = (sets as CharacterSet[]).map(s => CHARSETS[s]).join('');
      for (let seed = 1; seed <= 100; seed++) {
        for (const length of [8, 16, 64]) {
          const pw = generatePassword(
            { length, sets: sets as CharacterSet[] },
            testBytes(seed * 1000 + length),
          );
          expect(pw).toHaveLength(length);
          for (const ch of pw) {
            expect(pool).toContain(ch);
          }
          for (const s of sets as CharacterSet[]) {
            expect([...pw].some(ch => CHARSETS[s].includes(ch))).toBe(true);
          }
        }
      }
    },
  );

  test('rejects invalid options instead of degrading', () => {
    const src = testBytes(1);
    expect(() => generatePassword({ length: 16, sets: [] }, src)).toThrow(
      RangeError,
    );
    expect(() => generatePassword({ length: 7, sets: ['lower'] }, src)).toThrow(
      RangeError,
    );
    expect(() =>
      generatePassword({ length: 65, sets: ['lower'] }, src),
    ).toThrow(RangeError);
    expect(() =>
      generatePassword({ length: NaN, sets: ['lower'] }, src),
    ).toThrow(RangeError);
  });

  test('fails closed and never uses Math.random when the source throws', () => {
    const spy = jest.spyOn(Math, 'random');
    const broken: RandomBytes = () => {
      throw new SecureRandomUnavailableError('native module missing');
    };
    expect(() =>
      generatePassword({ length: 16, sets: CHARACTER_SETS }, broken),
    ).toThrow(SecureRandomUnavailableError);
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
  });

  test('character pools are unique and total 91', () => {
    const all = CHARACTER_SETS.map(s => CHARSETS[s]).join('');
    expect(all).toHaveLength(91);
    expect(new Set(all).size).toBe(91);
  });
});

describe('secureRandomBytes', () => {
  const g = globalThis as { crypto?: unknown };
  let saved: PropertyDescriptor | undefined;
  beforeEach(() => {
    saved = Object.getOwnPropertyDescriptor(g, 'crypto');
  });
  afterEach(() => {
    if (saved) {
      Object.defineProperty(g, 'crypto', saved);
    }
  });

  test('throws when crypto.getRandomValues is missing (no fallback)', () => {
    Object.defineProperty(g, 'crypto', {
      value: undefined,
      configurable: true,
    });
    expect(() => secureRandomBytes(new Uint8Array(4))).toThrow(
      SecureRandomUnavailableError,
    );
  });

  test('wraps errors from getRandomValues', () => {
    Object.defineProperty(g, 'crypto', {
      value: {
        getRandomValues: () => {
          throw new Error('boom');
        },
      },
      configurable: true,
    });
    expect(() => secureRandomBytes(new Uint8Array(4))).toThrow(
      SecureRandomUnavailableError,
    );
  });

  test('fills the array using crypto.getRandomValues', () => {
    const getRandomValues = jest.fn((a: Uint8Array) => a.fill(7));
    Object.defineProperty(g, 'crypto', {
      value: { getRandomValues },
      configurable: true,
    });
    const out = new Uint8Array(4);
    secureRandomBytes(out);
    expect(getRandomValues).toHaveBeenCalledWith(out);
    expect([...out]).toEqual([7, 7, 7, 7]);
  });
});

test('nominalEntropyBits = length * log2(pool size)', () => {
  expect(nominalEntropyBits(16, CHARACTER_SETS)).toBeCloseTo(
    16 * Math.log2(91),
    6,
  );
  expect(nominalEntropyBits(16, ['digits'])).toBeCloseTo(16 * Math.log2(10), 6);
  expect(nominalEntropyBits(16, [])).toBe(0);
});
