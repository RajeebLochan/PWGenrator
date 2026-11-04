import { StyleSheet, Switch, Text, View } from 'react-native';
import { Theme } from '../theme';

interface Props {
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  theme: Theme;
}

export function OptionSwitch({ label, value, onValueChange, theme }: Props) {
  return (
    <View style={[styles.row, { borderBottomColor: theme.border }]}>
      <Text
        style={[styles.label, { color: theme.onSurface }]}
        importantForAccessibility="no"
        accessibilityElementsHidden
      >
        {label}
      </Text>
      <Switch
        accessibilityLabel={label}
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: theme.switchTrackOff, true: theme.switchTrackOn }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 48,
    paddingVertical: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  label: {
    flex: 1,
    fontSize: 16,
    marginRight: 12,
  },
});
