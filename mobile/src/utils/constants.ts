import { GameMode } from '../types/game';

export const SUPPORTED_MODES: { id: GameMode; label: string; enabled: boolean }[] = [
  { id: 'ludo', label: 'Ludo', enabled: false },
  { id: 'tic_tac_toe', label: 'Tic Tac Toe', enabled: false },
  { id: 'uno', label: 'UNO', enabled: false },
  { id: 'carrom', label: 'Carrom', enabled: false },
  { id: 'chess', label: 'Chess', enabled: false },
  { id: 'match_battle', label: 'Match Battle', enabled: true }
];

export const ROOM_CODE_LENGTH = 6;
export const MATCH_BATTLE_TOTAL_CARDS = 20;
export const MATCH_BATTLE_GRID_COLUMNS = 4;
