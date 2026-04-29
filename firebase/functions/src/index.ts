import * as admin from 'firebase-admin';
import { onCall, HttpsError } from 'firebase-functions/https';

admin.initializeApp();

const db = admin.firestore();
const ROOM_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const TOTAL_CARDS = 20;

const CATALOG = Array.from({ length: 10 }).flatMap((_, idx) => {
  const id = `img-${idx + 1}`;
  return [
    { imageId: id, imageUrl: `https://cdn.example.com/match/${id}.png` },
    { imageId: id, imageUrl: `https://cdn.example.com/match/${id}.png` }
  ];
});

function makeRoomCode() {
  return Array.from({ length: 6 })
    .map(() => ROOM_CHARS[Math.floor(Math.random() * ROOM_CHARS.length)])
    .join('');
}

function shuffled<T>(arr: T[]) {
  const clone = [...arr];
  for (let i = clone.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [clone[i], clone[j]] = [clone[j], clone[i]];
  }
  return clone;
}

async function resolveUid(auth: { uid?: string } | undefined) {
  if (!auth?.uid) throw new HttpsError('unauthenticated', 'Authentication is required.');
  return auth.uid;
}

export const createRoom = onCall(async request => {
  const uid = await resolveUid(request.auth);
  const mode = String(request.data.mode ?? 'match_battle');
  const displayName = String(request.data.displayName ?? '').trim().slice(0, 30);
  if (!displayName) throw new HttpsError('invalid-argument', 'Display name is required.');

  let roomCode = makeRoomCode();
  while ((await db.doc(`rooms/${roomCode}`).get()).exists) roomCode = makeRoomCode();

  const cardsA = shuffled(CATALOG).map((entry, position) => ({
    id: `c-${position + 1}`,
    ...entry,
    position,
    state: 'hidden'
  }));
  const cardsB = shuffled(CATALOG).map((entry, position) => ({
    id: `c-${position + 1}`,
    ...entry,
    position,
    state: 'hidden'
  }));

  await db.doc(`rooms/${roomCode}`).set({
    roomCode,
    mode,
    createdAt: Date.now(),
    hostUid: uid,
    players: {
      [uid]: {
        uid,
        name: displayName,
        connected: true,
        score: 0,
        cardsRemaining: TOTAL_CARDS,
        lastSeenAt: Date.now()
      }
    },
    matchBattle: {
      status: 'waiting',
      turnUid: uid,
      pairPoolSize: TOTAL_CARDS
    }
  });

  await db.doc(`rooms/${roomCode}/boards/${uid}`).set({ uid, roomCode, cards: cardsA, updatedAt: Date.now() });
  await db.doc(`rooms/${roomCode}/meta/opponentBoardTemplate`).set({ cards: cardsB });

  return { roomCode };
});

export const joinRoom = onCall(async request => {
  const uid = await resolveUid(request.auth);
  const roomCode = String(request.data.roomCode ?? '').toUpperCase();
  const displayName = String(request.data.displayName ?? '').trim().slice(0, 30);
  if (!roomCode || !displayName) throw new HttpsError('invalid-argument', 'Room code and display name are required.');

  const roomRef = db.doc(`rooms/${roomCode}`);
  await db.runTransaction(async tx => {
    const roomSnap = await tx.get(roomRef);
    if (!roomSnap.exists) throw new HttpsError('not-found', 'Invalid room code.');
    const room = roomSnap.data() as any;
    const players = room.players ?? {};
    if (Object.keys(players).length >= 2 && !players[uid]) {
      throw new HttpsError('failed-precondition', 'Room is full.');
    }

    players[uid] = {
      uid,
      name: displayName,
      connected: true,
      score: players[uid]?.score ?? 0,
      cardsRemaining: players[uid]?.cardsRemaining ?? TOTAL_CARDS,
      lastSeenAt: Date.now()
    };

    tx.update(roomRef, {
      players,
      'matchBattle.status': Object.keys(players).length === 2 ? 'active' : 'waiting',
      'matchBattle.turnUid': room.hostUid
    });
  });

  const boardRef = db.doc(`rooms/${roomCode}/boards/${uid}`);
  const boardSnap = await boardRef.get();
  if (!boardSnap.exists) {
    const template = (await db.doc(`rooms/${roomCode}/meta/opponentBoardTemplate`).get()).data() as any;
    await boardRef.set({ uid, roomCode, cards: template.cards, updatedAt: Date.now() });
  }

  return { roomCode };
});

export const chooseCard = onCall(async request => {
  const uid = await resolveUid(request.auth);
  const roomCode = String(request.data.roomCode ?? '').toUpperCase();
  const cardId = String(request.data.cardId ?? '');

  const roomRef = db.doc(`rooms/${roomCode}`);
  const boardRef = db.doc(`rooms/${roomCode}/boards/${uid}`);

  await db.runTransaction(async tx => {
    const [roomSnap, myBoardSnap] = await Promise.all([tx.get(roomRef), tx.get(boardRef)]);
    if (!roomSnap.exists || !myBoardSnap.exists) throw new HttpsError('not-found', 'Room not found.');

    const room = roomSnap.data() as any;
    if (room.matchBattle.status !== 'active') throw new HttpsError('failed-precondition', 'Game is not active.');
    if (room.matchBattle.turnUid !== uid) throw new HttpsError('permission-denied', 'Not your turn.');
    const me = room.players[uid];
    if (me.selectedCardId) throw new HttpsError('failed-precondition', 'You already selected a card.');

    const myBoard = myBoardSnap.data() as any;
    const selected = myBoard.cards.find((c: any) => c.id === cardId && c.state === 'hidden');
    if (!selected) throw new HttpsError('invalid-argument', 'Card is not selectable.');

    selected.state = 'selected';
    tx.update(boardRef, { cards: myBoard.cards, updatedAt: Date.now() });

    const nextPlayers = { ...room.players, [uid]: { ...me, selectedCardId: cardId, lastSeenAt: Date.now() } };
    const opponent = Object.values(nextPlayers).find((p: any) => p.uid !== uid) as any;

    if (!opponent?.selectedCardId) {
      tx.update(roomRef, { players: nextPlayers, 'matchBattle.turnUid': opponent?.uid ?? uid });
      return;
    }

    const opponentBoardRef = db.doc(`rooms/${roomCode}/boards/${opponent.uid}`);
    const opponentBoardSnap = await tx.get(opponentBoardRef);
    const opponentBoard = opponentBoardSnap.data() as any;
    const opponentCard = opponentBoard.cards.find((c: any) => c.id === opponent.selectedCardId);

    const isMatch = selected.imageId === opponentCard.imageId;
    const lastPickerUid = uid;

    selected.state = 'revealed';
    opponentCard.state = 'revealed';

    if (isMatch) {
      selected.state = 'removed';
      opponentCard.state = 'removed';
      nextPlayers[lastPickerUid].score += 1;
      nextPlayers[lastPickerUid].cardsRemaining -= 1;
      nextPlayers[opponent.uid].cardsRemaining -= 1;
    } else {
      selected.state = 'hidden';
      opponentCard.state = 'hidden';
    }

    nextPlayers[lastPickerUid].selectedCardId = undefined;
    nextPlayers[opponent.uid].selectedCardId = undefined;

    const loser = Object.values(nextPlayers).find((p: any) => p.cardsRemaining <= 0) as any;
    const winner = loser ? Object.values(nextPlayers).find((p: any) => p.uid !== loser.uid) : undefined;

    tx.update(opponentBoardRef, { cards: opponentBoard.cards, updatedAt: Date.now() });
    tx.update(boardRef, { cards: myBoard.cards, updatedAt: Date.now() });
    tx.update(roomRef, {
      players: nextPlayers,
      'matchBattle.status': loser ? 'finished' : 'active',
      'matchBattle.winnerUid': winner?.uid ?? null,
      'matchBattle.loserUid': loser?.uid ?? null,
      'matchBattle.turnUid': opponent.uid
    });
  });
});

export const heartbeat = onCall(async request => {
  const uid = await resolveUid(request.auth);
  const roomCode = String(request.data.roomCode ?? '').toUpperCase();
  const roomRef = db.doc(`rooms/${roomCode}`);

  await db.runTransaction(async tx => {
    const roomSnap = await tx.get(roomRef);
    if (!roomSnap.exists) return;
    const room = roomSnap.data() as any;
    if (!room.players?.[uid]) return;
    tx.update(roomRef, {
      [`players.${uid}.connected`]: true,
      [`players.${uid}.lastSeenAt`]: Date.now()
    });
  });
});

export const sendWinnerMessage = onCall(async request => {
  const uid = await resolveUid(request.auth);
  const roomCode = String(request.data.roomCode ?? '').toUpperCase();
  const message = String(request.data.message ?? '').trim().slice(0, 140);
  if (!message) throw new HttpsError('invalid-argument', 'Message cannot be empty.');

  const roomRef = db.doc(`rooms/${roomCode}`);
  await db.runTransaction(async tx => {
    const roomSnap = await tx.get(roomRef);
    if (!roomSnap.exists) throw new HttpsError('not-found', 'Room not found.');
    const room = roomSnap.data() as any;

    if (room.matchBattle.winnerUid !== uid || room.matchBattle.status !== 'finished') {
      throw new HttpsError('permission-denied', 'Only the winner can send a message.');
    }
    const loserUid = room.matchBattle.loserUid;
    tx.update(roomRef, {
      [`players.${loserUid}.customMessage`]: message
    });
  });
});
