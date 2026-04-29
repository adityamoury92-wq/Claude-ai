import { create } from 'zustand';
import { PlayerBoardDoc, RoomDoc } from '../types/game';

interface GameStore {
  room?: RoomDoc;
  board?: PlayerBoardDoc;
  roomCode?: string;
  setRoomCode: (roomCode: string) => void;
  setRoom: (room?: RoomDoc) => void;
  setBoard: (board?: PlayerBoardDoc) => void;
}

export const useGameStore = create<GameStore>(set => ({
  setRoomCode: roomCode => set({ roomCode }),
  setRoom: room => set({ room }),
  setBoard: board => set({ board })
}));
