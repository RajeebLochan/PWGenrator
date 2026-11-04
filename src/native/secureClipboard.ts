import { NativeModules } from 'react-native';

/**
 * Typed wrapper over the app's own native module (PWGSecureClipboard):
 * - Android: marks the clip with ClipDescription.EXTRA_IS_SENSITIVE so the
 *   Android 13+ copy preview hides it; returns the clip timestamp as token.
 * - iOS: writes with UIPasteboard options localOnly (no Universal Clipboard)
 *   and expirationDate (the system removes it after ttlSeconds); returns the
 *   pasteboard changeCount as token.
 * The token lets clearIfUnchanged() clear only our own clip, never newer content.
 */
interface SecureClipboardNative {
  copy(text: string, ttlSeconds: number): Promise<string>;
  clearIfUnchanged(token: string): Promise<boolean>;
}

/** iOS enforces this expiry; Android clears only when the app is in the foreground. */
export const CLIPBOARD_TTL_SECONDS = 60;

function getNative(): SecureClipboardNative {
  const native = NativeModules.PWGSecureClipboard as
    | SecureClipboardNative
    | undefined;
  if (!native) {
    throw new Error('PWGSecureClipboard native module is not linked.');
  }
  return native;
}

/** Resolves with a token only after the platform reports a successful write. */
export function copySensitive(text: string): Promise<string> {
  try {
    return getNative().copy(text, CLIPBOARD_TTL_SECONDS);
  } catch (e) {
    return Promise.reject(e);
  }
}

/** Clears the clipboard if it still holds the clip identified by `token`. */
export async function clearIfUnchanged(token: string): Promise<boolean> {
  try {
    return await getNative().clearIfUnchanged(token);
  } catch {
    return false;
  }
}
