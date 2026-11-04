package com.pwgenrator.clipboard

import android.content.ClipData
import android.content.ClipDescription
import android.content.ClipboardManager
import android.content.Context
import android.os.Build
import android.os.PersistableBundle
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

/**
 * Copies passwords as sensitive clipboard content and clears them later only
 * if the clipboard still holds our clip (compared by clip timestamp, so the
 * clipboard content itself is never read).
 */
class SecureClipboardModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

  override fun getName(): String = NAME

  private fun clipboard(): ClipboardManager =
      reactApplicationContext.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager

  @ReactMethod
  fun copy(text: String, @Suppress("UNUSED_PARAMETER") ttlSeconds: Double, promise: Promise) {
    try {
      val clip = ClipData.newPlainText("password", text)
      // Hides the content from the Android 13+ copy preview. The string literal
      // equals ClipDescription.EXTRA_IS_SENSITIVE and also works below API 33.
      clip.description.extras =
          PersistableBundle().apply { putBoolean(EXTRA_IS_SENSITIVE, true) }
      val cm = clipboard()
      cm.setPrimaryClip(clip)
      val timestamp =
          if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            cm.primaryClipDescription?.timestamp ?: 0L
          } else {
            0L
          }
      promise.resolve(timestamp.toString())
    } catch (e: Exception) {
      promise.reject("E_CLIPBOARD_WRITE", "Could not write to the clipboard", e)
    }
  }

  @ReactMethod
  fun clearIfUnchanged(token: String, promise: Promise) {
    try {
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.P || token == "0") {
        promise.resolve(false)
        return
      }
      val cm = clipboard()
      // Returns null when the app is not focused (Android 10+); nothing is cleared then.
      val current = cm.primaryClipDescription?.timestamp?.toString()
      if (current != null && current == token) {
        cm.clearPrimaryClip()
        promise.resolve(true)
      } else {
        promise.resolve(false)
      }
    } catch (e: Exception) {
      promise.resolve(false)
    }
  }

  companion object {
    const val NAME = "PWGSecureClipboard"
    private const val EXTRA_IS_SENSITIVE = "android.content.extra.IS_SENSITIVE"
  }
}
