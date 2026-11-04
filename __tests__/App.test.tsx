/**
 * @format
 */
/* eslint-disable no-bitwise -- deterministic test byte stream */

import ReactTestRenderer, { ReactTestInstance } from 'react-test-renderer';
import {
  AccessibilityInfo,
  AppState,
  NativeModules,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  useColorScheme,
} from 'react-native';
import App from '../App';
import { CHARSETS } from '../src/password/charsets';
import { contrastRatio } from '../src/theme';

const clipboard = NativeModules.PWGSecureClipboard as {
  copy: jest.Mock;
  clearIfUnchanged: jest.Mock;
};
const g = globalThis as { crypto?: unknown };
let savedCrypto: PropertyDescriptor | undefined;
let root: ReactTestInstance;

/** Deterministic stand-in for the OS CSPRNG (tests only). */
function installTestCrypto(seed = 1) {
  let s = seed;
  Object.defineProperty(g, 'crypto', {
    configurable: true,
    value: {
      getRandomValues: (a: Uint8Array) => {
        for (let i = 0; i < a.length; i++) {
          s ^= s << 13;
          s >>>= 0;
          s ^= s >>> 17;
          s ^= s << 5;
          s >>>= 0;
          a[i] = s & 0xff;
        }
        return a;
      },
    },
  });
}

async function render() {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<App />);
  });
  root = r.root;
}
const textOf = (n: ReactTestInstance): string =>
  n.children.map(c => (typeof c === 'string' ? c : textOf(c))).join('');
const button = (label: string) =>
  root.find(
    n =>
      typeof n.type !== 'string' &&
      n.props.accessibilityRole === 'button' &&
      n.props.accessibilityLabel === label &&
      typeof n.props.onPress === 'function',
  );
const isDisabled = (label: string) => button(label).props.disabled === true;
const press = (label: string) =>
  ReactTestRenderer.act(async () => {
    await button(label).props.onPress();
  });
const setLength = (v: string) =>
  ReactTestRenderer.act(async () => {
    root.findByType(TextInput).props.onChangeText(v);
  });
const switches = () => root.findAllByType(Switch);
const toggle = (i: number, v: boolean) =>
  ReactTestRenderer.act(async () => {
    switches()[i].props.onValueChange(v);
  });
const passwordNode = () => root.findByProps({ testID: 'password-text' });
const shown = () => textOf(passwordNode());
const screenText = () => root.findAllByType(Text).map(textOf).join('\n');

beforeEach(async () => {
  savedCrypto = Object.getOwnPropertyDescriptor(g, 'crypto');
  installTestCrypto();
  clipboard.copy.mockReset().mockResolvedValue('42');
  clipboard.clearIfUnchanged.mockReset().mockResolvedValue(true);
  (useColorScheme as unknown as jest.Mock).mockReturnValue('light');
  jest
    .spyOn(AccessibilityInfo, 'announceForAccessibility')
    .mockImplementation(() => {});
  await render();
});
afterEach(() => {
  if (savedCrypto) {
    Object.defineProperty(g, 'crypto', savedCrypto);
  }
  jest.restoreAllMocks();
});

test('initial state: default 16, all types on, Copy disabled', () => {
  expect(root.findByType(TextInput).props.value).toBe('16');
  expect(switches().map(s => s.props.value)).toEqual([true, true, true, true]);
  expect(shown()).toBe('Press "Generate" to create a password');
  expect(isDisabled('Copy')).toBe(true);
  expect(isDisabled('Generate')).toBe(false);
});

test('generates a password of the requested length containing every selected type', async () => {
  await setLength('20');
  await press('Generate');
  const pw = shown();
  expect(pw).toHaveLength(20);
  for (const set of Object.values(CHARSETS)) {
    expect([...pw].some(c => set.includes(c))).toBe(true);
  }
  expect(AccessibilityInfo.announceForAccessibility).toHaveBeenCalledWith(
    'New 20-character password generated.',
  );
});

test.each(['', '   ', 'abc', '12abc', '12.9', '0x10', '7', '65'])(
  'invalid length %j: inline error, Generate disabled, no password',
  async input => {
    await setLength(input);
    expect(isDisabled('Generate')).toBe(true);
    expect(screenText()).toMatch(
      /Enter a length\.|Use whole numbers only\.|Choose between 8 and 64 characters\./,
    );
    await press('Generate');
    expect(shown()).toBe('Press "Generate" to create a password');
  },
);

test('no character type selected: Generate disabled with message', async () => {
  for (let i = 0; i < 4; i++) {
    await toggle(i, false);
  }
  expect(isDisabled('Generate')).toBe(true);
  expect(screenText()).toContain('Select at least one character type.');
});

test('changing settings after generation marks the password stale and disables Copy', async () => {
  await press('Generate');
  const pw = shown();
  await toggle(3, false);
  expect(shown()).toBe(pw);
  expect(screenText()).toContain(
    'Settings changed. Generate again to apply them.',
  );
  expect(isDisabled('Copy')).toBe(true);
  await press('Generate');
  expect(screenText()).not.toContain('Settings changed');
  expect([...shown()].some(c => CHARSETS.symbols.includes(c))).toBe(false);
});

test('copy reports success only after the native write resolves', async () => {
  await press('Generate');
  await press('Copy');
  expect(clipboard.copy).toHaveBeenCalledWith(shown(), 60);
  expect(screenText()).toMatch(/^Copied\./m);
});

test('copy failure shows an error, never a success message', async () => {
  clipboard.copy.mockRejectedValue(new Error('denied'));
  await press('Generate');
  await press('Copy');
  expect(screenText()).toContain("Couldn't copy.");
  expect(screenText()).not.toMatch(/^Copied\./m);
});

test('reset restores defaults, clears the password and our clipboard entry', async () => {
  await setLength('30');
  await toggle(0, false);
  await press('Generate');
  await press('Copy');
  await press('Reset settings');
  expect(shown()).toBe('Press "Generate" to create a password');
  expect(root.findByType(TextInput).props.value).toBe('16');
  expect(switches().map(s => s.props.value)).toEqual([true, true, true, true]);
  expect(clipboard.clearIfUnchanged).toHaveBeenCalledWith('42');
  expect(screenText()).toContain('Settings reset.');
});

test('secure random failure: no password and a clear message (no fallback)', async () => {
  Object.defineProperty(g, 'crypto', { configurable: true, value: undefined });
  const random = jest.spyOn(Math, 'random');
  await press('Generate');
  expect(shown()).toBe('Press "Generate" to create a password');
  expect(screenText()).toContain("Couldn't generate securely on this device.");
  expect(random).not.toHaveBeenCalled();
});

test('password is masked while the app is not active', async () => {
  let listener: (s: string) => void = () => {};
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_e, cb) => {
    listener = cb as (s: string) => void;
    return { remove: () => {} } as ReturnType<typeof AppState.addEventListener>;
  });
  await render();
  await press('Generate');
  const pw = shown();
  await ReactTestRenderer.act(async () => listener('inactive'));
  expect(shown()).not.toContain(pw);
  await ReactTestRenderer.act(async () => listener('active'));
  expect(shown()).toBe(pw);
});

test.each(['light', 'dark'])(
  '%s mode: password text is readable (>= 4.5:1)',
  async scheme => {
    (useColorScheme as unknown as jest.Mock).mockReturnValue(scheme);
    await render();
    await press('Generate');
    const text = StyleSheet.flatten(passwordNode().props.style);
    const card = StyleSheet.flatten(
      root.findByProps({ testID: 'password-card' }).props.style,
    );
    expect(
      contrastRatio(text.color, card.backgroundColor),
    ).toBeGreaterThanOrEqual(4.5);
  },
);

test('controls expose accessible labels and roles', () => {
  expect(switches().map(s => s.props.accessibilityLabel)).toEqual([
    'Lowercase (a–z)',
    'Uppercase (A–Z)',
    'Digits (0–9)',
    'Symbols (!@#…)',
  ]);
  expect(root.findByType(TextInput).props.accessibilityLabel).toBe(
    'Password length',
  );
  for (const label of ['Generate', 'Copy', 'Reset settings']) {
    expect(button(label)).toBeTruthy();
  }
});
