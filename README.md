# PWGenrator

A password generator for Android and iOS, built with React Native and TypeScript.

<div align="center">
  <img src="screenshot.png" alt="PWGenrator screenshot (earlier version)" width="300"/>
</div>

_The screenshot shows an earlier version of the interface._

## Features

- **Secure randomness:** characters are chosen with the operating system's cryptographically secure random number generator (`SecRandomCopyBytes` on iOS, `java.security.SecureRandom` on Android, via [`react-native-get-random-values`](https://github.com/LinusU/react-native-get-random-values)). Selection uses rejection sampling, so every character is equally likely. If secure randomness is unavailable, no password is generated; there is no weaker fallback.
- **Length from 8 to 64 characters** (default 16), with inline validation.
- **Character types:** lowercase, uppercase, digits and symbols. Every selected type appears at least once.
- **Safer copying:**
  - Android: copied passwords are marked as sensitive, so the Android 13+ clipboard preview hides them. The app clears its own copy when you reset, or when you return after a minute, if nothing newer has been copied.
  - iOS: copied passwords stay on this device (no Universal Clipboard) and iOS removes them from the clipboard after one minute.
- **Privacy:** the password is hidden from screenshots, screen recording and the Recents screen on Android, and from the app switcher on iOS.
- **Local only:** passwords are never stored or sent anywhere. Release builds on Android do not request network access.
- Light and dark themes, screen-reader labels and announcements.

The strength shown ("About N bits") is `length × log2(number of possible characters)`. It assumes the password is used exactly as generated; it is not a "time to crack" estimate.

## Requirements

- Node.js **20.19.4** or newer
- Android: Android Studio, **JDK 17**, Android SDK 36 (min SDK 24)
- iOS (macOS only): **Xcode 16.1** or newer, Ruby with Bundler (for CocoaPods); minimum iOS 15.1

## Setup

```bash
git clone https://github.com/RajeebLochan/PWGenrator.git
cd PWGenrator
npm install
```

iOS only:

```bash
cd ios && bundle install && bundle exec pod install && cd ..
```

## Running

```bash
npm start            # Metro bundler
npm run android      # or: npm run ios
```

## Checks

```bash
npm run typecheck
npm run lint
npm run format:check
npm test
```

## Release signing (Android)

Release builds are signed only with your own upload key. Without it, `assembleRelease` / `bundleRelease` fail on purpose rather than falling back to the public debug key.

1. Create an upload key (keep it out of git):
   ```bash
   keytool -genkeypair -v -storetype PKCS12 -keystore pwgenrator-upload.keystore -alias pwgenrator-upload -keyalg RSA -keysize 2048 -validity 10000
   ```
2. Add these to `~/.gradle/gradle.properties` (or pass them from CI secrets):
   ```properties
   PWG_UPLOAD_STORE_FILE=/absolute/path/to/pwgenrator-upload.keystore
   PWG_UPLOAD_STORE_PASSWORD=...
   PWG_UPLOAD_KEY_ALIAS=pwgenrator-upload
   PWG_UPLOAD_KEY_PASSWORD=...
   ```
3. Build:
   ```bash
   cd android && ./gradlew bundleRelease   # AAB for Google Play
   ```

## Project structure

```
App.tsx                      Screen layout
index.js                     Entry point (installs crypto.getRandomValues first)
src/password/                Pure generation and validation logic (unit tested)
src/native/secureClipboard.ts  Wrapper for the app's native clipboard module
src/usePasswordGenerator.ts  Screen state
src/components/, src/theme.ts
android/app/src/main/java/com/pwgenrator/clipboard/   Android clipboard module
ios/PWGSecureClipboard/      iOS clipboard module (local CocoaPod)
__tests__/                   Jest tests
```

## Distribution

There are no published builds yet. Build from source as described above.

## License

[MIT](LICENSE)
