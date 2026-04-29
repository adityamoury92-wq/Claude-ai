# Duo Arena (Real-time 2-Player Mobile Game)

This repository contains a production-ready starter for a real-time multiplayer mobile game where two players connect with a short room code. The app supports a mode lobby with:

- Ludo
- Tic Tac Toe
- UNO
- Carrom
- Chess
- Match Battle (fully implemented)

> In this baseline, `Match Battle` is implemented end-to-end with backend move validation. The other modes are intentionally listed in the lobby and can be added using the same room + state architecture.

## Tech stack

- **Mobile client**: React Native (Expo + TypeScript)
- **Realtime backend**: Firebase Firestore + Cloud Functions
- **Auth**: Firebase Authentication (anonymous or provider-based)
- **State management**: Zustand

## Core flow

1. Player A creates a room and receives a 6-character room code.
2. Player B joins using that code.
3. Backend marks room as active once both players are connected.
4. Both players receive identical image pools for Match Battle (20 cards / 10 pairs), but each player board is shuffled differently.
5. Card selections are submitted through Cloud Functions (never trusted client-only).

## Match Battle rules implemented

- Strict 2-player online match.
- 20 cards chosen from a shared catalog and duplicated into pairs.
- Both players have the same 20 image identities but different positions.
- Players pick one card each; reveal happens only after both selected.
- If images match:
  - Last picker gets +1 point.
  - Both cards are removed from both boards.
- If no match:
  - Cards go back to hidden state.
- Match ends when a player has no cards remaining.
- Winner can send a custom message to loser.

## Fairness and anti-cheat

- Only Cloud Functions can mutate room/board state.
- Turn and move legality are validated on the backend.
- Client writes are denied by Firestore rules.
- Score and winner logic are computed server-side in transactions.

## Connection resilience

- Client sends periodic heartbeat updates.
- Player status includes `connected` and `lastSeenAt`.
- Rejoin is supported by preserving board documents for known users.
- Invalid room code and full-room errors are surfaced from backend.

## Project structure

- `mobile/` – Expo client UI and realtime listeners.
- `firebase/functions/` – secure game engine API (create room, join room, choose card, heartbeat, winner message).
- `firebase/firestore.rules` – hard deny direct writes to game state.

## Local development

```bash
# mobile app
cd mobile
npm install
npm run start

# cloud functions
cd ../firebase/functions
npm install
npm run build
```

Set Firebase config in Expo env variables:

- `EXPO_PUBLIC_FIREBASE_API_KEY`
- `EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `EXPO_PUBLIC_FIREBASE_PROJECT_ID`
- `EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `EXPO_PUBLIC_FIREBASE_APP_ID`

## Isse try kaise kare? (Quick test in Hindi)

1. Firebase console me new project banao.
2. **Authentication → Sign-in method → Anonymous** enable karo.
3. Firestore database create karo (production/test kisi me bhi, but rules deploy karna zaroori hai).
4. Root pe `firebase.json` + `.firebaserc` setup karke deploy karo:
   - `firebase deploy --only firestore:rules`
   - `firebase deploy --only functions`
5. `mobile/.env` (ya shell env) me sab `EXPO_PUBLIC_FIREBASE_*` values daalo.
6. App chalane ke liye:
   - Terminal 1: `cd mobile && npm install && npm run start`
   - Expo se do devices/emulators kholo (ya ek emulator + ek real phone).
7. Device A me **Create Room** dabao, code share karo.
8. Device B me **Join Room** se same code enter karo.
9. Ab Match Battle real-time sync test karo:
   - card select,
   - central lock/reveal,
   - score update,
   - finish ke baad winner message.

## Notes for scaling

- Move image catalog to Firestore collection or CDN manifest.
- Add server timer windows for pick deadlines.
- Add reconnection grace + auto-win on hard disconnect.
- Add observer anti-collusion telemetry if needed.
