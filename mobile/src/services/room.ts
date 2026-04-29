import { httpsCallable } from 'firebase/functions';
import { doc, onSnapshot } from 'firebase/firestore';
import { db, functions } from './firebase';
import { PlayerBoardDoc, RoomDoc } from '../types/game';

const createRoomFn = httpsCallable(functions, 'createRoom');
const joinRoomFn = httpsCallable(functions, 'joinRoom');
const chooseCardFn = httpsCallable(functions, 'chooseCard');
const sendWinnerMessageFn = httpsCallable(functions, 'sendWinnerMessage');
const heartbeatFn = httpsCallable(functions, 'heartbeat');

export const createRoom = async (payload: { mode: RoomDoc['mode']; displayName: string }) => {
  const { data } = await createRoomFn(payload);
  return data as { roomCode: string };
};

export const joinRoom = async (payload: { roomCode: string; displayName: string }) => {
  const { data } = await joinRoomFn(payload);
  return data as { roomCode: string };
};

export const chooseCard = async (payload: { roomCode: string; cardId: string }) => {
  await chooseCardFn(payload);
};

export const sendWinnerMessage = async (payload: { roomCode: string; message: string }) => {
  await sendWinnerMessageFn(payload);
};

export const heartbeat = async (roomCode: string) => {
  await heartbeatFn({ roomCode });
};

export const listenToRoom = (roomCode: string, cb: (data: RoomDoc | undefined) => void) => {
  return onSnapshot(doc(db, 'rooms', roomCode), snap => cb(snap.data() as RoomDoc | undefined));
};

export const listenToBoard = (
  roomCode: string,
  uid: string,
  cb: (data: PlayerBoardDoc | undefined) => void
) => {
  return onSnapshot(doc(db, 'rooms', roomCode, 'boards', uid), snap => cb(snap.data() as PlayerBoardDoc | undefined));
};
