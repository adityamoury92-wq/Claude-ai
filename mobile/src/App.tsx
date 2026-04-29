import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, SafeAreaView, Text, View } from 'react-native';
import { nanoid } from 'nanoid/non-secure';
import { signInAnonymously } from 'firebase/auth';
import { LobbyScreen } from './screens/LobbyScreen';
import { MatchBattleScreen } from './screens/MatchBattleScreen';
import { useGameStore } from './store/useGameStore';
import { auth } from './services/firebase';

export default function App() {
  const roomCode = useGameStore(s => s.roomCode);
  const uid = useMemo(() => nanoid(10), []);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    signInAnonymously(auth)
      .then(() => setAuthReady(true))
      .catch(error => {
        setAuthError(error.message);
      });
  }, []);

  if (authError) {
    return (
      <SafeAreaView style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 }}>
        <Text style={{ fontWeight: '700', marginBottom: 8 }}>Auth failed</Text>
        <Text>{authError}</Text>
      </SafeAreaView>
    );
  }

  if (!authReady) {
    return (
      <SafeAreaView style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ gap: 8, alignItems: 'center' }}>
          <ActivityIndicator />
          <Text>Connecting…</Text>
        </View>
      </SafeAreaView>
    );
  }

  return <SafeAreaView style={{ flex: 1 }}>{roomCode ? <MatchBattleScreen uid={uid} /> : <LobbyScreen />}</SafeAreaView>;
}
