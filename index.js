/**
 * @format
 */

// Must be the first import: installs crypto.getRandomValues backed by the OS
// CSPRNG (SecRandomCopyBytes on iOS, SecureRandom on Android).
import 'react-native-get-random-values';
import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

AppRegistry.registerComponent(appName, () => App);
