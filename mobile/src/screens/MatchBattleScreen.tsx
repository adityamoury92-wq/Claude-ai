import { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import { CardGrid } from '../components/CardGrid';
import { CentralReveal } from '../components/CentralReveal';
import { Scoreboard } from '../components/Scoreboard';
import { chooseCard, heartbeat, listenToBoard, listenToRoom, sendWinnerMessage } from '../services/room';
import { useGameStore } from '../store/useGameStore';

export function MatchBattleScreen({ uid }: { uid: string }) {
  const roomCode = useGameStore(s => s.roomCode);
  const room = useGameStore(s => s.room);
  const board = useGameStore(s => s.board);
  const setRoom = useGameStore(s => s.setRoom);
  const setBoard = useGameStore(s => s.setBoard);
  const [winnerMessage, setWinnerMessage] = useState('Good game!');

  useEffect(() => {
    if (!roomCode) return;

    const unsubRoom = listenToRoom(roomCode, setRoom);
    const unsubBoard = listenToBoard(roomCode, uid, setBoard);
    const interval = setInterval(() => heartbeat(roomCode).catch(() => undefined), 6000);

    return () => {
      unsubRoom();
      unsubBoard();
      clearInterval(interval);
    };
  }, [roomCode, setBoard, setRoom, uid]);

  const canChoose = useMemo(() => {
    if (!room) return false;
    const me = room.players[uid];
    return room.matchBattle?.status === 'active' && !me?.selectedCardId && room.matchBattle.turnUid === uid;
  }, [room, uid]);

  if (!roomCode || !room) {
    return <Text style={{ marginTop: 100, textAlign: 'center' }}>Loading room...</Text>;
  }

  const me = room.players[uid];
  const opponent = Object.values(room.players).find(p => p.uid !== uid);

  const handleSelect = async (cardId: string) => {
    await chooseCard({ roomCode, cardId });
  };

  const isWinner = room.matchBattle?.winnerUid === uid;
  const canSendMessage = room.matchBattle?.status === 'finished' && isWinner;

  return (
    <View style={{ flex: 1, padding: 16, gap: 12 }}>
      <Text style={{ fontWeight: '700', fontSize: 20 }}>Room: {roomCode}</Text>
      <Scoreboard room={room} />
      <Text>
        {room.matchBattle?.status === 'waiting'
          ? 'Waiting for opponent...'
          : canChoose
          ? 'Your turn to select a card'
          : 'Opponent selecting card...'}
      </Text>
      <CentralReveal room={room} board={board} myUid={uid} />
      <CardGrid cards={board?.cards ?? []} disabled={!canChoose} onSelect={handleSelect} />
      {room.matchBattle?.status === 'finished' && (
        <Text style={{ fontWeight: '700' }}>{isWinner ? 'You won!' : `${opponent?.name ?? 'Opponent'} won.`}</Text>
      )}
      {canSendMessage && (
        <>
          <TextInput value={winnerMessage} onChangeText={setWinnerMessage} style={{ borderWidth: 1, borderRadius: 10, padding: 10 }} placeholder="Message to loser" />
          <Pressable
            onPress={async () => {
              try {
                await sendWinnerMessage({ roomCode, message: winnerMessage.trim() });
                Alert.alert('Sent', 'Message delivered to opponent.');
              } catch (error) {
                Alert.alert('Error', String(error));
              }
            }}
            style={{ backgroundColor: '#9333ea', borderRadius: 10, padding: 12 }}
          >
            <Text style={{ color: '#fff', textAlign: 'center' }}>Send Message</Text>
          </Pressable>
        </>
      )}
      {!isWinner && me?.customMessage && (
        <Text style={{ backgroundColor: '#fef3c7', padding: 10, borderRadius: 10 }}>Winner says: {me.customMessage}</Text>
      )}
    </View>
  );
}
