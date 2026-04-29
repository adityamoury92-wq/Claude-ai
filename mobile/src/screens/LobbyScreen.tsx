import { useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import { createRoom, joinRoom } from '../services/room';
import { ModePicker } from '../components/ModePicker';
import { GameMode } from '../types/game';
import { useGameStore } from '../store/useGameStore';

export function LobbyScreen() {
  const [displayName, setDisplayName] = useState('');
  const [roomInput, setRoomInput] = useState('');
  const [mode, setMode] = useState<GameMode>('match_battle');
  const setRoomCode = useGameStore(s => s.setRoomCode);

  const onCreateRoom = async () => {
    const trimmedName = displayName.trim();
    if (!trimmedName) {
      Alert.alert('Name required', 'Enter a display name to create a room.');
      return;
    }
    const { roomCode } = await createRoom({ mode, displayName: trimmedName });
    setRoomCode(roomCode);
  };

  const onJoinRoom = async () => {
    const trimmedName = displayName.trim();
    if (!trimmedName || !roomInput.trim()) {
      Alert.alert('Missing data', 'Enter name and room code.');
      return;
    }
    await joinRoom({ roomCode: roomInput.trim().toUpperCase(), displayName: trimmedName });
    setRoomCode(roomInput.trim().toUpperCase());
  };

  return (
    <View style={{ flex: 1, padding: 20, justifyContent: 'center', gap: 12 }}>
      <Text style={{ fontSize: 26, fontWeight: '700' }}>Duo Arena</Text>
      <TextInput placeholder="Display Name" value={displayName} onChangeText={setDisplayName} style={{ borderWidth: 1, borderRadius: 10, padding: 10 }} />
      <ModePicker selected={mode} onChange={setMode} />
      <Pressable onPress={onCreateRoom} style={{ backgroundColor: '#4f46e5', borderRadius: 10, padding: 12 }}>
        <Text style={{ color: '#fff', textAlign: 'center' }}>Create Room</Text>
      </Pressable>
      <TextInput placeholder="Enter room code" value={roomInput} autoCapitalize="characters" onChangeText={setRoomInput} style={{ borderWidth: 1, borderRadius: 10, padding: 10 }} />
      <Pressable onPress={onJoinRoom} style={{ backgroundColor: '#0f766e', borderRadius: 10, padding: 12 }}>
        <Text style={{ color: '#fff', textAlign: 'center' }}>Join Room</Text>
      </Pressable>
    </View>
  );
}
