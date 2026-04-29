import { Text, View } from 'react-native';
import { RoomDoc } from '../types/game';

export function Scoreboard({ room }: { room: RoomDoc }) {
  const players = Object.values(room.players);

  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
      {players.map(player => (
        <View key={player.uid}>
          <Text style={{ fontWeight: '700' }}>{player.name}</Text>
          <Text>Score: {player.score}</Text>
          <Text>Cards: {player.cardsRemaining}</Text>
        </View>
      ))}
    </View>
  );
}
