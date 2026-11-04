import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, AppState, Platform } from 'react-native';
import {
  CHARACTER_SETS,
  CharacterSet,
  LENGTH_DEFAULT,
} from './password/charsets';
import { generatePassword, nominalEntropyBits } from './password/generate';
import {
  RandomBytes,
  SecureRandomUnavailableError,
  secureRandomBytes,
} from './password/secureRandom';
import { parseLength } from './password/validation';
import {
  CLIPBOARD_TTL_SECONDS,
  clearIfUnchanged,
  copySensitive,
} from './native/secureClipboard';

export type SetSelection = Record<CharacterSet, boolean>;

type Result =
  | { status: 'idle' }
  | { status: 'ready'; password: string; settingsKey: string }
  | { status: 'error'; message: string };

const DEFAULT_SETS: SetSelection = {
  lower: true,
  upper: true,
  digits: true,
  symbols: true,
};

const settingsKeyOf = (length: string, sets: SetSelection) =>
  `${length.trim()}|${CHARACTER_SETS.filter(s => sets[s]).join(',')}`;

function announce(message: string) {
  AccessibilityInfo.announceForAccessibility(message);
}

export function usePasswordGenerator(
  randomBytes: RandomBytes = secureRandomBytes,
) {
  const [lengthText, setLengthText] = useState(String(LENGTH_DEFAULT));
  const [sets, setSets] = useState<SetSelection>(DEFAULT_SETS);
  const [result, setResult] = useState<Result>({ status: 'idle' });
  const [statusMessage, setStatusMessage] = useState('');
  const [isBackgrounded, setIsBackgrounded] = useState(false);
  const clip = useRef<{ token: string; copiedAt: number } | null>(null);

  const lengthResult = useMemo(() => parseLength(lengthText), [lengthText]);
  const selectedSets = useMemo(
    () => CHARACTER_SETS.filter(s => sets[s]),
    [sets],
  );
  const setsError =
    selectedSets.length === 0 ? 'Select at least one character type.' : null;
  const lengthError = lengthResult.ok ? null : lengthResult.error;
  const canGenerate = lengthResult.ok && !setsError;

  const currentKey = settingsKeyOf(lengthText, sets);
  const password = result.status === 'ready' ? result.password : null;
  const isStale =
    result.status === 'ready' && result.settingsKey !== currentKey;

  const entropyBits = lengthResult.ok
    ? nominalEntropyBits(lengthResult.value, selectedSets)
    : null;

  const generate = useCallback(() => {
    if (!lengthResult.ok || selectedSets.length === 0) {
      return;
    }
    try {
      const pw = generatePassword(
        { length: lengthResult.value, sets: selectedSets },
        randomBytes,
      );
      setResult({ status: 'ready', password: pw, settingsKey: currentKey });
      setStatusMessage('');
      announce(`New ${pw.length}-character password generated.`);
    } catch (e) {
      const message =
        e instanceof SecureRandomUnavailableError
          ? "Couldn't generate securely on this device. No password was created."
          : e instanceof Error
          ? e.message
          : 'Could not generate a password.';
      setResult({ status: 'error', message });
      setStatusMessage('');
      announce(message);
    }
  }, [lengthResult, selectedSets, randomBytes, currentKey]);

  const copy = useCallback(async () => {
    if (!password || isStale) {
      return;
    }
    try {
      const token = await copySensitive(password);
      clip.current = { token, copiedAt: Date.now() };
      const message =
        Platform.OS === 'ios'
          ? 'Copied. The clipboard clears in 1 minute.'
          : 'Copied. Hidden from the clipboard preview.';
      setStatusMessage(message);
      announce(message);
    } catch {
      const message =
        "Couldn't copy. Select the password and copy it manually.";
      setStatusMessage(message);
      announce(message);
    }
  }, [password, isStale]);

  const clearOurClip = useCallback(async () => {
    const current = clip.current;
    clip.current = null;
    if (current) {
      await clearIfUnchanged(current.token);
    }
  }, []);

  const reset = useCallback(() => {
    setLengthText(String(LENGTH_DEFAULT));
    setSets(DEFAULT_SETS);
    setResult({ status: 'idle' });
    clearOurClip();
    setStatusMessage('Settings reset.');
    announce('Settings reset.');
  }, [clearOurClip]);

  const toggleSet = useCallback((set: CharacterSet, value: boolean) => {
    setSets(prev => ({ ...prev, [set]: value }));
  }, []);

  // Hide the password while the app is not active (app switcher snapshot), and
  // on return clear our clip if its time-to-live has passed (Android has no
  // system expiry; iOS already removed it via expirationDate).
  useEffect(() => {
    const sub = AppState.addEventListener('change', state => {
      setIsBackgrounded(state !== 'active');
      const current = clip.current;
      if (
        state === 'active' &&
        current &&
        Date.now() - current.copiedAt >= CLIPBOARD_TTL_SECONDS * 1000
      ) {
        clearOurClip();
      }
    });
    return () => sub.remove();
  }, [clearOurClip]);

  return {
    lengthText,
    setLengthText,
    sets,
    toggleSet,
    password,
    isStale,
    errorMessage: result.status === 'error' ? result.message : null,
    lengthError,
    setsError,
    canGenerate,
    entropyBits,
    statusMessage,
    isBackgrounded,
    generate,
    copy,
    reset,
  };
}
