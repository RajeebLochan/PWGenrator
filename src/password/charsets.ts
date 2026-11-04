export type CharacterSet = 'lower' | 'upper' | 'digits' | 'symbols';

export const CHARACTER_SETS: readonly CharacterSet[] = [
  'lower',
  'upper',
  'digits',
  'symbols',
];

export const CHARSETS: Readonly<Record<CharacterSet, string>> = {
  lower: 'abcdefghijklmnopqrstuvwxyz',
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  digits: '0123456789',
  symbols: '!@#$%^&*()_+~`|}{[]:;?><,./-=',
};

export const CHARSET_LABELS: Readonly<Record<CharacterSet, string>> = {
  lower: 'Lowercase (a–z)',
  upper: 'Uppercase (A–Z)',
  digits: 'Digits (0–9)',
  symbols: 'Symbols (!@#…)',
};

export const LENGTH_MIN = 8;
export const LENGTH_MAX = 64;
export const LENGTH_DEFAULT = 16;
/** Below this length the UI shows a non-blocking hint. */
export const LENGTH_RECOMMENDED = 12;
