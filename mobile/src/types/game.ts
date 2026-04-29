export type GameMode = 'ludo' | 'tic_tac_toe' | 'uno' | 'carrom' | 'chess' | 'match_battle';

export type CardState = 'hidden' | 'selected' | 'revealed' | 'removed';

export interface MatchCard {
  id: string;
  imageId: string;
  imageUrl: string;
  position: number;
  state: CardState;
}

export interface PlayerState {
  uid: string;
  name: string;
  connected: boolean;
  score: number;
  cardsRemaining: number;
  selectedCardId?: string;
  customMessage?: string;
  lastSeenAt: number;
}

export interface MatchBattleState {
  status: 'waiting' | 'active' | 'revealing' | 'finished' | 'abandoned';
  turnUid?: string;
  revealAt?: number;
  winnerUid?: string;
  loserUid?: string;
  pairPoolSize: number;
}

export interface RoomDoc {
  roomCode: string;
  mode: GameMode;
  createdAt: number;
  hostUid: string;
  players: Record<string, PlayerState>;
  matchBattle?: MatchBattleState;
}

export interface PlayerBoardDoc {
  uid: string;
  roomCode: string;
  cards: MatchCard[];
  updatedAt: number;
}
