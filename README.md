# PWGenrator

A cross-platform password generator application built with React Native and TypeScript.

## Prerequisites

- Node.js (>= 20.0)
- React Native CLI
- Android Studio (for Android development)
- Xcode (for iOS development, macOS only)

## Installation

1. **Clone the repository**
   ```bash
   git clone <https://github.com/RajeebLochan/PWGenerator>
   cd PWGenrator
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **iOS Setup** (macOS only)
   ```bash
   cd ios && pod install && cd ..
   ```

## Running the Application

### Android
```bash
npx react-native run-android
```

**Requirements:**
- Android SDK installed via Android Studio
- Android device connected via USB or Android emulator running
- Developer options and USB debugging enabled on physical device

### iOS
```bash
npx react-native run-ios
```

**Requirements:**
- macOS operating system
- Xcode installed from App Store
- iOS Simulator or physical iOS device connected
- Valid Apple Developer account (for physical device deployment)

## Development Commands

### Metro Bundler
Start the Metro development server:
```bash
npx react-native start
```

### Clean Build
Reset Metro cache and clean builds:
```bash
npx react-native start --reset-cache
```

### Platform-Specific Builds

**Android Debug Build:**
```bash
cd android && ./gradlew assembleDebug
```

**iOS Debug Build:**
```bash
cd ios && xcodebuild -workspace PWGenrator.xcworkspace -scheme PWGenrator build
```

## Project Structure

```
PWGenrator/
├── android/          # Android native code
├── ios/             # iOS native code
├── App.tsx          # Main application component
├── package.json     # Node.js dependencies
└── README.md        # Project documentation
```

## Dependencies

**Core Dependencies:**
- React Native 0.81.4
- React 19.1.0
- TypeScript 5.8.3

**Additional Libraries:**
- @react-native-clipboard/clipboard
- react-native-safe-area-context
- yup

## Build Configuration

**Android:**
- Target SDK: API 34
- Minimum SDK: API 21
- Gradle: 8.14.3

**iOS:**
- Deployment Target: iOS 11.0
- Xcode: 15.0+

## Troubleshooting

**Common Issues:**

1. **Metro bundler port conflict:**
   ```bash
   npx react-native start --port 8082
   ```

2. **Android build failures:**
   ```bash
   cd android && ./gradlew clean && cd ..
   npx react-native run-android
   ```

3. **iOS build failures:**
   ```bash
   cd ios && rm -rf build && cd ..
   npx react-native run-ios
   ```

4. **Clear React Native cache:**
   ```bash
   npx react-native start --reset-cache
   ```


