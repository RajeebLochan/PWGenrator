/**
 * @format
 */

import {
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
  useColorScheme,
} from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { ActionButton } from './src/components/ActionButton';
import { OptionSwitch } from './src/components/OptionSwitch';
import {
  CHARACTER_SETS,
  CHARSET_LABELS,
  LENGTH_MAX,
  LENGTH_MIN,
  LENGTH_RECOMMENDED,
} from './src/password/charsets';
import { useTheme } from './src/theme';
import { usePasswordGenerator } from './src/usePasswordGenerator';

const GUTTER = 20;

function PasswordGenerator() {
  const theme = useTheme();
  const isDarkMode = useColorScheme() === 'dark';
  const insets = useSafeAreaInsets();
  const pg = usePasswordGenerator();

  const lengthValue = Number(pg.lengthText.trim());
  const showShortHint = !pg.lengthError && lengthValue < LENGTH_RECOMMENDED;

  const passwordShown = pg.password !== null && !pg.isBackgrounded;
  let display: string;
  if (pg.password === null) {
    display = 'Press "Generate" to create a password';
  } else if (pg.isBackgrounded) {
    display = '••••••••';
  } else {
    display = pg.password;
  }

  return (
    <>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <ScrollView
        style={{ backgroundColor: theme.background }}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.container,
          {
            paddingTop: GUTTER + insets.top,
            paddingBottom: GUTTER + insets.bottom,
            paddingLeft: GUTTER + insets.left,
            paddingRight: GUTTER + insets.right,
          },
        ]}
      >
        <Text
          accessibilityRole="header"
          style={[styles.heading, { color: theme.onSurface }]}
        >
          Password Generator
        </Text>

        <View
          testID="password-card"
          style={[styles.card, { backgroundColor: theme.surface }]}
        >
          <Text
            testID="password-text"
            selectable={passwordShown}
            accessibilityLabel={
              passwordShown ? undefined : 'No password generated yet'
            }
            style={[
              passwordShown ? styles.password : styles.placeholder,
              { color: passwordShown ? theme.onSurface : theme.muted },
            ]}
          >
            {display}
          </Text>
          {pg.isStale && (
            <Text style={[styles.note, { color: theme.error }]}>
              Settings changed. Generate again to apply them.
            </Text>
          )}
          {pg.errorMessage && (
            <Text
              accessibilityLiveRegion="polite"
              style={[styles.note, { color: theme.error }]}
            >
              {pg.errorMessage}
            </Text>
          )}
          {pg.entropyBits !== null && !pg.setsError && (
            <Text style={[styles.note, { color: theme.muted }]}>
              About {Math.floor(pg.entropyBits)} bits if chosen at random with
              these settings.
            </Text>
          )}
        </View>

        <View style={styles.actions}>
          <ActionButton
            label="Generate"
            onPress={pg.generate}
            disabled={!pg.canGenerate}
            backgroundColor={theme.primary}
            color={theme.onPrimary}
          />
          <ActionButton
            label="Copy"
            onPress={pg.copy}
            disabled={pg.password === null || pg.isStale}
            backgroundColor={theme.secondary}
            color={theme.onSecondary}
            accessibilityHint="Copies the password to the clipboard"
          />
        </View>
        {pg.statusMessage !== '' && (
          <Text
            accessibilityLiveRegion="polite"
            style={[styles.status, { color: theme.onSurface }]}
          >
            {pg.statusMessage}
          </Text>
        )}

        <View style={styles.section}>
          <Text
            nativeID="lengthLabel"
            style={[styles.label, { color: theme.onSurface }]}
          >
            Length ({LENGTH_MIN}–{LENGTH_MAX})
          </Text>
          <TextInput
            accessibilityLabel="Password length"
            accessibilityHint={`Between ${LENGTH_MIN} and ${LENGTH_MAX} characters`}
            accessibilityLabelledBy="lengthLabel"
            value={pg.lengthText}
            onChangeText={pg.setLengthText}
            keyboardType="number-pad"
            returnKeyType="done"
            maxLength={3}
            style={[
              styles.input,
              {
                color: theme.onSurface,
                borderColor: pg.lengthError ? theme.error : theme.border,
                backgroundColor: theme.surface,
              },
            ]}
          />
          {pg.lengthError && (
            <Text
              accessibilityLiveRegion="polite"
              style={[styles.note, { color: theme.error }]}
            >
              {pg.lengthError}
            </Text>
          )}
          {showShortHint && (
            <Text style={[styles.note, { color: theme.muted }]}>
              {LENGTH_RECOMMENDED} or more characters is recommended.
            </Text>
          )}
        </View>

        <View style={styles.section}>
          {CHARACTER_SETS.map(set => (
            <OptionSwitch
              key={set}
              label={CHARSET_LABELS[set]}
              value={pg.sets[set]}
              onValueChange={v => pg.toggleSet(set, v)}
              theme={theme}
            />
          ))}
          <Text
            style={[
              styles.note,
              { color: pg.setsError ? theme.error : theme.muted },
            ]}
          >
            {pg.setsError ?? 'Each selected type appears at least once.'}
          </Text>
        </View>

        <View style={styles.actions}>
          <ActionButton
            label="Reset settings"
            onPress={pg.reset}
            backgroundColor={theme.secondary}
            color={theme.onSecondary}
            accessibilityHint="Restores default settings and clears the password"
          />
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  heading: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  card: {
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
  },
  password: {
    fontSize: 18,
    letterSpacing: 1,
    textAlign: 'center',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  placeholder: {
    fontSize: 16,
    textAlign: 'center',
  },
  note: {
    fontSize: 14,
    marginTop: 8,
  },
  status: {
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  section: {
    marginTop: 20,
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    minHeight: 48,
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
