import { Pressable, Text, View } from 'react-native';
import { GameMode } from '../types/game';
import { SUPPORTED_MODES } from '../utils/constants';

export function ModePicker({ selected, onChange }: { selected: GameMode; onChange: (mode: GameMode) => void }) {
  return (
    <View style={{ gap: 8 }}>
      {SUPPORTED_MODES.map(mode => (
        <Pressable
          key={mode.id}
          disabled={!mode.enabled}
          onPress={() => onChange(mode.id)}
          style={{
            padding: 12,
            borderRadius: 10,
            borderWidth: 1,
            borderColor: selected === mode.id ? '#4f46e5' : '#d1d5db',
            opacity: mode.enabled ? 1 : 0.5
          }}
        >
          <Text>{mode.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}
