import { Pressable, Text, View } from 'react-native';
import { MatchCard } from '../types/game';
import { MATCH_BATTLE_GRID_COLUMNS } from '../utils/constants';

export function CardGrid({
  cards,
  disabled,
  onSelect
}: {
  cards: MatchCard[];
  disabled: boolean;
  onSelect: (cardId: string) => void;
}) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {cards.map(card => {
        if (card.state === 'removed') {
          return <View key={card.id} style={{ width: `${100 / MATCH_BATTLE_GRID_COLUMNS - 2}%`, height: 62 }} />;
        }
        return (
          <Pressable
            key={card.id}
            disabled={disabled || card.state === 'selected' || card.state === 'revealed'}
            onPress={() => onSelect(card.id)}
            style={{
              width: `${100 / MATCH_BATTLE_GRID_COLUMNS - 2}%`,
              height: 62,
              borderRadius: 10,
              borderWidth: 1,
              borderColor: '#94a3b8',
              justifyContent: 'center',
              alignItems: 'center',
              backgroundColor: card.state === 'selected' ? '#c7d2fe' : '#e2e8f0'
            }}
          >
            <Text>{card.state === 'revealed' ? card.imageId : '🂠'}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
