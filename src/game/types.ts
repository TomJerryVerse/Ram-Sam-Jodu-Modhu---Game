export type GameMode = 'RHYTHM' | 'CLASSIC_CHIT' | 'CHIT';
export type TempoKey = 'relaxed' | 'classic' | 'fast';
export type DisplayMode = 'NORMAL' | 'MINIMIZED';
export type AppScreen = 'TITLE' | 'LOBBY' | 'PLAYING' | 'RESULTS';
export type PlaySource = 'F4T' | 'LOCAL' | 'SOLO';

export type EliminationReason =
  | 'TIMEOUT'
  | 'SELF_CALL'
  | 'INVALID_TARGET'
  | 'DESYNC'
  | 'FALSE_CLAIM'
  | 'PENALTY'
  | 'LEFT';

export interface F4TUser {
  id: string;
  role?: 'OWNER' | 'GUEST' | string;
}

export interface ChitCard {
  id: string;
  title: string;
  roleHint: string;
  accent: string;
}

export interface SeatPlayer {
  seatIndex: number;
  folkName: string;
  folkBn: string;
  userId: string | null;
  isBot: boolean;
  alive: boolean;
  eliminatedReason?: EliminationReason;
  eliminatedAt?: number;
  streak: number;
  score: number;
  lastPassedAt?: number;
  /** Only populated locally for your own chit or when host reveals all chits at round end. */
  revealedChit?: ChitCard | null;
}

export interface Spectator {
  userId: string;
  joinedAt: number;
}

export interface CallEdge {
  fromSeat: number;
  toSeat: number;
  fromName: string;
  toName: string;
  at: number;
  seq: number;
}

export interface EventBannerData {
  id: string;
  prefix?: string;
  userId?: string | null;
  userFolkName?: string;
  middle?: string;
  targetUserId?: string | null;
  targetFolkName?: string;
  suffix?: string;
  tone: 'gold' | 'mint' | 'coral';
  at: number;
}

export interface RoundPrompt {
  id: string;
  title: string;
  instruction: string;
  twist: string;
}

export interface LobbyConfig {
  maxPlayers: number;
  mode: GameMode;
  tempo: TempoKey;
}

export interface RoomState {
  roomId: string;
  hostId: string;
  screen: Exclude<AppScreen, 'TITLE'>;
  config: LobbyConfig;
  seats: SeatPlayer[];
  spectators: Spectator[];
  /** userId -> epoch ms until which rejoin is blocked (30s cooldown). */
  kickCooldowns: Record<string, number>;
  /** Authoritative turn state */
  roundNumber: number;
  turnSeq: number;
  activeSeatIndex: number;
  turnStartedAt: number;
  turnDurationMs: number;
  rallyCount: number;
  bestRally: number;
  lastCall: CallEdge | null;
  winnerSeatIndex: number | null;
  /** Mystery Chit state (publicly safe; never holds other players' secret chits) */
  chitsDealt: boolean;
  chitsRevealed: boolean;
  activePrompt: RoundPrompt | null;
  promptCounter: number;
  /** Last notable event banner synced to room */
  banner: EventBannerData | null;
  /** Heartbeat timestamp for stale room TTL filtering (3 minutes) */
  updatedAt: number;
}

export interface PrivateChitPayload {
  type: 'PRIVATE_CHIT';
  roundNumber: number;
  chit: ChitCard;
}

export interface PrivateChitHandPayload {
  type: 'PRIVATE_CHIT_HAND';
  roundNumber: number;
  hand: string[];
}

export type NetMessage =
  | { type: 'LOBBY_SYNC'; room: RoomState }
  | { type: 'STATE_SYNC'; room: RoomState }
  | { type: 'LOBBY_CLOSED'; roomId: string }
  | { type: 'REQ_SYNC' }
  | { type: 'REQ_JOIN' }
  | { type: 'REQ_LEAVE' }
  | { type: 'REQ_CALL'; targetSeatIndex: number; turnSeq: number; roundNumber: number }
  | { type: 'REQ_PASS_CHIT'; cardIndex: number; turnSeq: number; roundNumber: number }
  | { type: 'REQ_CLAIM_CHIT'; roundNumber: number }
  | { type: 'REQ_DESYNC'; turnSeq: number }
  | { type: 'KICK_NOTICE'; until: number }
  | PrivateChitPayload
  | PrivateChitHandPayload;
