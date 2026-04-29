import { Text, View } from 'react-native';
import { PlayerBoardDoc, RoomDoc } from '../types/game';

export function CentralReveal({ room, board, myUid }: { room: RoomDoc; board?: PlayerBoardDoc; myUid: string }) {
  const me = room.players[myUid];
  const other = Object.values(room.players).find(p => p.uid !== myUid);
  const myCard = board?.cards.find(c => c.id === me?.selectedCardId);

  return (
    <View
      style={{
        height: 110,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#cbd5e1',
        padding: 10,
        marginBottom: 12,
        flexDirection: 'row',
        justifyContent: 'space-between'
      }}
    >
      <View>
        <Text>You</Text>
        <Text>{myCard ? (myCard.state === 'revealed' ? myCard.imageId : 'Card locked') : 'No selection'}</Text>
      </View>
      <View>
        <Text>Opponent</Text>
        <Text>{other?.selectedCardId ? 'Card locked' : 'Waiting...'}</Text>
      </View>
    </View>
  );
}
