/* eslint-env jest */
import { NativeModules } from 'react-native';

// App-owned native clipboard module (android/.../clipboard, ios/PWGSecureClipboard).
NativeModules.PWGSecureClipboard = {
  copy: jest.fn(() => Promise.resolve('1')),
  clearIfUnchanged: jest.fn(() => Promise.resolve(true)),
};

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);
