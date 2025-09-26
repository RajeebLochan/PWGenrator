/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import { useState } from 'react';
import {
  StatusBar,
  StyleSheet,
  useColorScheme,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Switch,
  ScrollView,
  ToastAndroid,
  Platform,
  Alert,
} from 'react-native';
import Clipboard from '@react-native-clipboard/clipboard';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import * as yup from 'yup';

const PasswordSchema = yup.object().shape({
  passwordLength: yup
    .number()
    .min(4, 'Password must be at least 4 characters')
    .max(20, 'Password cannot be more than 20 characters')
    .required('Password length is required'),
});

function PasswordGenerator() {
  const isDarkMode = useColorScheme() === 'dark';
  const insets = useSafeAreaInsets();
  const [password, setPassword] = useState('');
  const [isPassGenerated, setIsPassGenerated] = useState(false);
  const [lowercase, setLowercase] = useState(true);
  const [uppercase, setUppercase] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [passwordLength, setPasswordLength] = useState('12');

  const generatedPasswordString = (length: number, hasLower: boolean, hasUpper: boolean, hasNumber: boolean, hasSymbol: boolean) => {
    const lower = 'abcdefghijklmnopqrstuvwxyz';
    const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const number = '0123456789';
    const symbol = '!@#$%^&*()_+~`|}{[]:;?><,./-=';

    let characterList = '';
    if (hasLower) {
      characterList += lower;
    }
    if (hasUpper) {
      characterList += upper;
    }
    if (hasNumber) {
      characterList += number;
    }
    if (hasSymbol) {
      characterList += symbol;
    }

    let password = '';
    const characterListLength = characterList.length;

    for (let i = 0; i < length; i++) {
      const characterIndex = Math.floor(Math.random() * characterListLength);
      password += characterList.charAt(characterIndex);
    }
    return password;
  }

  const createPassword = () => {
    const length = parseInt(passwordLength);
    if (length > 20) {
      showAlert('Password length cannot be more than 20 characters');
      return;
    }
    if (length < 4) {
      showAlert('Password must be at least 4 characters');
      return;
    }
    if (!lowercase && !uppercase && !numbers && !symbols) {
      showAlert('Please select at least one character type');
      return;
    }
    const pass = generatedPasswordString(length, lowercase, uppercase, numbers, symbols);
    setPassword(pass);
    setIsPassGenerated(true);
  }

  const resetPassword = () => {
    setPassword('');
    setIsPassGenerated(false);
    setLowercase(true);
    setUppercase(true);
    setNumbers(true);
    setSymbols(true);
    setPasswordLength('12');
  }

  const copyToClipboard = () => {
    if (password) {
      Clipboard.setString(password);
      if (Platform.OS === 'android') {
        ToastAndroid.show('Password copied to clipboard!', ToastAndroid.SHORT);
      } else {
        showAlert('Password copied to clipboard!');
      }
    }
  }

  const showAlert = (message: string) => {
    if (Platform.OS === 'ios') {
      Alert.alert('Password Generator', message);
    } else {
      Alert.alert('Password Generator', message);
    }
  }

  return (
    <>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <ScrollView 
        contentContainerStyle={{
          ...styles.container,
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
          paddingLeft: insets.left,
          paddingRight: insets.right,
        }}
        style={{
          backgroundColor: isDarkMode ? '#000' : '#F5F5F5',
        }}
      >
        <Text style={[
          styles.heading, 
          { color: isDarkMode ? '#FFF' : '#000' }
        ]}>
          Password Generator
        </Text>
        
        {/* Password Display Section */}
        <View style={styles.passwordContainer}>
          <Text style={[
            styles.passwordDisplay, 
            { color: isDarkMode ? '#FFF' : '#000' }
          ]}>
            {isPassGenerated ? password : 'Press "Generate" to create a password'}
          </Text>
          {isPassGenerated && (
            <TouchableOpacity 
              style={styles.copyButton}
              onPress={copyToClipboard}
            >
              <Text style={styles.copyButtonText}>Copy</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Password Length Input */}
        <View style={styles.inputWrapper}>
          <Text style={[
            styles.inputLabel, 
            { color: isDarkMode ? '#FFF' : '#000' }
          ]}>
            Password Length:
          </Text>
          <TextInput
            style={[
              styles.input,
              { color: isDarkMode ? '#FFF' : '#000', borderColor: isDarkMode ? '#FFF' : '#000' }
            ]}
            value={passwordLength}
            onChangeText={setPasswordLength}
            keyboardType="numeric"
            placeholder="Ex: 12"
            placeholderTextColor={isDarkMode ? '#CCC' : '#777'}
          />
        </View>

        {/* Character Type Toggles */}
        <View style={styles.optionsContainer}>
          <View style={styles.optionRow}>
            <Text style={[
              styles.optionLabel, 
              { color: isDarkMode ? '#FFF' : '#000' }
            ]}>
              Include Lowercase Letters
            </Text>
            <Switch 
              value={lowercase}
              onValueChange={setLowercase}
              trackColor={{ false: '#767577', true: '#81b0ff' }}
              thumbColor={lowercase ? '#f5dd4b' : '#f4f3f4'}
            />
          </View>

          <View style={styles.optionRow}>
            <Text style={[
              styles.optionLabel, 
              { color: isDarkMode ? '#FFF' : '#000' }
            ]}>
              Include Uppercase Letters
            </Text>
            <Switch 
              value={uppercase}
              onValueChange={setUppercase}
              trackColor={{ false: '#767577', true: '#81b0ff' }}
              thumbColor={uppercase ? '#f5dd4b' : '#f4f3f4'}
            />
          </View>

          <View style={styles.optionRow}>
            <Text style={[
              styles.optionLabel, 
              { color: isDarkMode ? '#FFF' : '#000' }
            ]}>
              Include Numbers
            </Text>
            <Switch 
              value={numbers}
              onValueChange={setNumbers}
              trackColor={{ false: '#767577', true: '#81b0ff' }}
              thumbColor={numbers ? '#f5dd4b' : '#f4f3f4'}
            />
          </View>

          <View style={styles.optionRow}>
            <Text style={[
              styles.optionLabel, 
              { color: isDarkMode ? '#FFF' : '#000' }
            ]}>
              Include Special Symbols
            </Text>
            <Switch 
              value={symbols}
              onValueChange={setSymbols}
              trackColor={{ false: '#767577', true: '#81b0ff' }}
              thumbColor={symbols ? '#f5dd4b' : '#f4f3f4'}
            />
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, styles.generateButton]}
            onPress={createPassword}
          >
            <Text style={styles.buttonText}>Generate Password</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.resetButton]}
            onPress={resetPassword}
          >
            <Text style={styles.buttonText}>Reset</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  heading: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  passwordContainer: {
    width: '100%',
    backgroundColor: '#000000ff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
    position: 'relative',
  },
  passwordDisplay: {
    fontSize: 16,
    textAlign: 'center',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    paddingVertical: 10,
    paddingHorizontal: 5,
  },
  copyButton: {
    position: 'absolute',
    right: 10,
    top: 10,
    backgroundColor: '#007BFF',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 5,
  },
  copyButtonText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    width: '100%',
  },
  inputLabel: {
    flex: 1,
    fontSize: 16,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 16,
  },
  optionsContainer: {
    width: '100%',
    marginBottom: 20,
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#DDDDDD',
  },
  optionLabel: {
    fontSize: 16,
  },
  buttonContainer: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  button: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  generateButton: {
    backgroundColor: '#28A745',
  },
  resetButton: {
    backgroundColor: '#DC3545',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

function App() {
  return (
    <SafeAreaProvider>
      <PasswordGenerator />
    </SafeAreaProvider>
  );
}

export default App;