import type {
  ChitCard,
  EliminationReason,
  EventBannerData,
  F4TUser,
  LobbyConfig,
  RoomState,
  RoundPrompt,
  SeatPlayer,
  TempoKey,
} from './types';

export const FOLK_NAMES: readonly string[] = [
  'Ram',
  'Sham',
  'Jodu',
  'Modhu',
  'Hari',
  'Bolai',
];

export const FOLK_NAMES_BN: readonly string[] = [
  'রাম',
  'শ্যাম',
  'যদু',
  'মধু',
  'হরি',
  'বলাই',
];

export const SEAT_ACCENTS: readonly string[] = [
  '#EF635D', // Ram - Vermilion coral
  '#5EA6FF', // Sham - Monsoon sky
  '#3AD28A', // Jodu - Bamboo mint
  '#F2B929', // Modhu - Marigold gold
  '#F59E56', // Hari - Terracotta saffron
  '#C38EF5', // Bolai - Lotus violet
];

export const TEMPO_PRESETS: Record<
  TempoKey,
  { label: string; ms: number; hint: string }
> = {
  relaxed: { label: 'Relaxed', ms: 2800, hint: '2.8s beat' },
  classic: { label: 'Classic', ms: 2200, hint: '2.2s beat' },
  fast: { label: 'Fast', ms: 1700, hint: '1.7s beat' },
};

export const KICK_COOLDOWN_MS = 30_000;
export const HEARTBEAT_INTERVAL_MS = 60_000;
export const STALE_ROOM_TTL_MS = 180_000;
export const MIN_TURN_WINDOW_MS = 1150;
export const TURN_DESYNC_GRACE_MS = 260;

export const CHIT_DECK: readonly ChitCard[] = [
  {
    id: 'chit-zamindar',
    title: 'Babu',
    roleHint: 'The Landlord — calls the rhythm with pride.',
    accent: '#F2B929',
  },
  {
    id: 'chit-kotwal',
    title: 'Kotwal',
    roleHint: 'The Watchman — spots hesitation and asks tough questions.',
    accent: '#5EA6FF',
  },
  {
    id: 'chit-baul',
    title: 'Baul',
    roleHint: 'The Singer — speaks or hums every clue in rhythm.',
    accent: '#3AD28A',
  },
  {
    id: 'chit-chor',
    title: 'Chor',
    roleHint: 'The Trickster — stay calm and blend in without getting caught!',
    accent: '#EF635D',
  },
  {
    id: 'chit-kobi',
    title: 'Kobi',
    roleHint: 'The Poet — drops a playful rhyme when prompted.',
    accent: '#F59E56',
  },
  {
    id: 'chit-pandit',
    title: 'Pandit',
    roleHint: 'The Scholar — gives the sharpest single-word clues.',
    accent: '#C38EF5',
  },
  {
    id: 'chit-dhaki',
    title: 'Dhaki',
    roleHint: 'The Drummer — keeps everyone clapping on the beat.',
    accent: '#4DD4D0',
  },
  {
    id: 'chit-mora',
    title: 'Mora',
    roleHint: 'The Quiet Guest — listen closely and deflect suspicion.',
    accent: '#F285B2',
  },
];

export const FOLK_PROMPTS: readonly RoundPrompt[] = [
  {
    id: 'p-rhyme',
    title: 'Rhythm Greeting',
    instruction: 'Say your seat name twice on the beat before calling the next player!',
    twist: 'Fastest laugh or missed clap takes the penalty.',
  },
  {
    id: 'p-baul',
    title: 'Spot the Trickster',
    instruction: 'Everyone give one 3-word clue about village life. Vote aloud who sounds like the Chor.',
    twist: 'Host assigns a penalty to whoever gets caught or stays silent.',
  },
  {
    id: 'p-twist',
    title: 'Tongue-Twister Beat',
    instruction: 'Say "Ram Sam Jodu Modhu" backwards once over voice chat right now!',
    twist: 'Stumble twice? Host taps Penalty on your seat.',
  },
  {
    id: 'p-hum',
    title: 'Folk Hum Challenge',
    instruction: 'Hum 3 seconds of your favorite song without naming it, then pass the call.',
    twist: 'Zero hesitation allowed.',
  },
  {
    id: 'p-statue',
    title: 'Echo the Caller',
    instruction: 'Repeat the last caller’s seat name before shouting your own target!',
    twist: 'Skip the echo and you owe a penalty.',
  },
  {
    id: 'p-word',
    title: 'One-Word Story',
    instruction: 'Pass the call around the circle adding one word to a hilarious tea-stall story.',
    twist: 'Keep it on the drumbeat.',
  },
];

export const CHIT_BN_MAP: Record<string, { title: string; roleHint: string }> = {
  'chit-zamindar': {
    title: 'বাবু (Babu)',
    roleHint: 'জমিদার — গর্ব আর দাপটের সাথে ছন্দ ধরে রাখো।',
  },
  'chit-kotwal': {
    title: 'কোতোয়াল (Kotwal)',
    roleHint: 'পাহারাদার — কারও দ্বিধা ধরো আর কঠিন প্রশ্ন করো।',
  },
  'chit-baul': {
    title: 'বাউল (Baul)',
    roleHint: 'গায়ক — প্রতিটা ক্লু গানের সুরে বা তালে বলো।',
  },
  'chit-chor': {
    title: 'চোর (Chor)',
    roleHint: 'ফাঁকিবাজ — শান্ত থাকো, ধরা না পড়ে সবার সাথে মিশে যাও!',
  },
  'chit-kobi': {
    title: 'কবি (Kobi)',
    roleHint: 'ছড়াকার — পালা এলে মজার একটি ছড়া শোনাও।',
  },
  'chit-pandit': {
    title: 'পণ্ডিত (Pandit)',
    roleHint: 'জ্ঞানী — সবচেয়ে ধারালো এক-শব্দের ক্লু দাও।',
  },
  'chit-dhaki': {
    title: 'ঢাকী (Dhaki)',
    roleHint: 'বাদক — সবাইকে তালি দিয়ে তালে ধরে রাখো।',
  },
  'chit-mora': {
    title: 'মোড়া (Mora)',
    roleHint: 'চুপচাপ অতিথি — মন দিয়ে শোনো আর সন্দেহ এড়াও।',
  },
};

export const PROMPT_BN_MAP: Record<string, { title: string; instruction: string; twist: string }> = {
  'p-rhyme': {
    title: 'তালের অভিবাদন',
    instruction: 'পরের প্লেয়ারকে ডাকার আগে তালে তালে নিজের সিটের নাম দুইবার বলো!',
    twist: 'তালে ভুল করলে বা হেসে ফেললেই পেনাল্টি।',
  },
  'p-baul': {
    title: 'চোর ধরো',
    instruction: 'গ্রামের জীবন নিয়ে সবাই ৩ শব্দের একটি ক্লু দাও, তারপর ভোট করে ধরো কে চোর!',
    twist: 'ধরা পড়লে বা চুপ থাকলে হোস্ট পেনাল্টি দেবে।',
  },
  'p-twist': {
    title: 'উল্টো নাম চ্যালেঞ্জ',
    instruction: 'এখনই ভয়েসে "রাম শ্যাম যদু মধু" উল্টো করে একবার বলো!',
    twist: 'দুইবার আটকে গেলেই সিটে পেনাল্টি।',
  },
  'p-hum': {
    title: 'গানের গুনগুন',
    instruction: 'নাম না বলে পছন্দের গানের ৩ সেকেন্ড গুনগুন করে কল পাস করো!',
    twist: 'একটুও থামা যাবে না।',
  },
  'p-statue': {
    title: 'ইকো কল',
    instruction: 'নিজের টার্গেট ডাকার আগে আগের কলারের সিটের নামটা জোরে রিপিট করো!',
    twist: 'রিপিট করতে ভুললেই পেনাল্টি।',
  },
  'p-word': {
    title: 'এক-শব্দের গল্প',
    instruction: 'চায়ের দোকানের মজার গল্পে গোল করে একজন একজন মাত্র একটি শব্দ যোগ করে কল পাস করো!',
    twist: 'ঢোলের তালেই শব্দ বলো।',
  },
};

export function getLocalizedChit(
  chit: ChitCard,
  lang: 'bn' | 'en'
): { title: string; roleHint: string } {
  if (lang === 'bn' && CHIT_BN_MAP[chit.id]) {
    return CHIT_BN_MAP[chit.id];
  }
  return { title: chit.title, roleHint: chit.roleHint };
}

export function getLocalizedPrompt(
  prompt: RoundPrompt,
  lang: 'bn' | 'en'
): { title: string; instruction: string; twist: string } {
  if (lang === 'bn' && PROMPT_BN_MAP[prompt.id]) {
    return PROMPT_BN_MAP[prompt.id];
  }
  return { title: prompt.title, instruction: prompt.instruction, twist: prompt.twist };
}

export function getFolkName(seatIndex: number): string {
  return FOLK_NAMES[seatIndex % FOLK_NAMES.length];
}

export function getFolkNameBn(seatIndex: number): string {
  return FOLK_NAMES_BN[seatIndex % FOLK_NAMES_BN.length];
}

export function getSeatAccent(seatIndex: number): string {
  return SEAT_ACCENTS[seatIndex % SEAT_ACCENTS.length];
}

export function clampMaxPlayers(n: number): number {
  if (!Number.isFinite(n)) return 4;
  return Math.max(2, Math.min(6, Math.round(n)));
}

export function computeTurnWindowMs(baseMs: number, rallyCount: number): number {
  const stepReductions = Math.floor(Math.max(0, rallyCount) / 4);
  return Math.max(MIN_TURN_WINDOW_MS, baseMs - stepReductions * 120);
}

/**
 * Authoritative Free4Talk Owner detection.
 * Waits for PARTICIPANT_LIST before falling back to lowest userId so Guests
 * never flash Owner controls during initial handshake.
 */
export function resolveOwnerId(
  inFree4Talk: boolean,
  me: F4TUser | null,
  participants: readonly F4TUser[],
  hasParticipantList: boolean
): string | null {
  if (!inFree4Talk) return me?.id ?? null;

  const map = new Map<string, F4TUser>();
  for (const p of participants) {
    if (p && p.id) map.set(p.id, p);
  }
  if (me && me.id) map.set(me.id, me);

  const list = Array.from(map.values());
  const explicitOwner = list.find((u) => u.role === 'OWNER');
  if (explicitOwner) return explicitOwner.id;

  // Critical: do not guess lowest ID before PARTICIPANT_LIST arrives.
  if (!hasParticipantList) return null;
  if (list.length === 0) return null;

  list.sort((a, b) => a.id.localeCompare(b.id));
  return list[0].id;
}

export function isStaleRoom(updatedAt: number, now: number): boolean {
  return now - updatedAt > STALE_ROOM_TTL_MS;
}

export function isUserKicked(
  kickCooldowns: Record<string, number>,
  userId: string,
  now: number
): boolean {
  const until = kickCooldowns[userId];
  return typeof until === 'number' && until > now;
}

export function getKickRemainingSec(
  kickCooldowns: Record<string, number>,
  userId: string,
  now: number
): number {
  const until = kickCooldowns[userId];
  if (typeof until !== 'number' || until <= now) return 0;
  return Math.ceil((until - now) / 1000);
}

export function pruneKickCooldowns(
  kickCooldowns: Record<string, number>,
  now: number
): Record<string, number> {
  const next: Record<string, number> = {};
  for (const [id, until] of Object.entries(kickCooldowns)) {
    if (until > now) next[id] = until;
  }
  return next;
}

export function makeSeats(count: number, existing?: SeatPlayer[]): SeatPlayer[] {
  const total = clampMaxPlayers(count);
  const seats: SeatPlayer[] = [];
  for (let i = 0; i < total; i++) {
    const prev = existing?.[i];
    seats.push({
      seatIndex: i,
      folkName: getFolkName(i),
      folkBn: getFolkNameBn(i),
      userId: prev?.userId ?? null,
      isBot: prev?.isBot ?? false,
      alive: true,
      streak: 0,
      score: prev?.score ?? 0,
      revealedChit: null,
    });
  }
  return seats;
}

export function createBanner(
  partial: Omit<EventBannerData, 'id' | 'at'>,
  now: number
): EventBannerData {
  return {
    ...partial,
    id: `${now}-${Math.random().toString(36).slice(2, 7)}`,
    at: now,
  };
}

export function createInitialRoom(
  roomId: string,
  hostId: string,
  now: number,
  config: Partial<LobbyConfig> = {}
): RoomState {
  const maxPlayers = clampMaxPlayers(config.maxPlayers ?? 4);
  const mode = config.mode ?? 'RHYTHM';
  const tempo = config.tempo ?? 'classic';
  const seats = makeSeats(maxPlayers);
  // Auto-seat the Owner into Seat 0 (Ram)
  seats[0].userId = hostId;
  seats[0].isBot = false;

  return {
    roomId,
    hostId,
    screen: 'LOBBY',
    config: { maxPlayers, mode, tempo },
    seats,
    spectators: [],
    kickCooldowns: {},
    roundNumber: 0,
    turnSeq: 0,
    activeSeatIndex: 0,
    turnStartedAt: now,
    turnDurationMs: TEMPO_PRESETS[tempo].ms,
    rallyCount: 0,
    bestRally: 0,
    lastCall: null,
    winnerSeatIndex: null,
    chitsDealt: false,
    chitsRevealed: false,
    activePrompt: null,
    promptCounter: 0,
    banner: null,
    updatedAt: now,
  };
}

export function findSeatByUserId(
  room: RoomState,
  userId: string
): SeatPlayer | undefined {
  return room.seats.find((s) => s.userId === userId);
}

export function updateLobbyConfig(
  room: RoomState,
  patch: Partial<LobbyConfig>,
  now: number
): RoomState {
  const maxPlayers =
    patch.maxPlayers !== undefined
      ? clampMaxPlayers(patch.maxPlayers)
      : room.config.maxPlayers;
  const mode = patch.mode ?? room.config.mode;
  const tempo = patch.tempo ?? room.config.tempo;

  const existingSeated = room.seats.filter((s) => s.userId !== null);
  const seats = makeSeats(maxPlayers);
  const overflowSpectators = [...room.spectators];

  // Keep existing seated players in order; move overflow humans to spectators
  let cursor = 0;
  for (const player of existingSeated) {
    if (cursor < maxPlayers) {
      seats[cursor].userId = player.userId;
      seats[cursor].isBot = player.isBot;
      seats[cursor].score = player.score;
      cursor++;
    } else if (!player.isBot && player.userId) {
      if (!overflowSpectators.some((sp) => sp.userId === player.userId)) {
        overflowSpectators.push({ userId: player.userId, joinedAt: now });
      }
    }
  }

  return {
    ...room,
    config: { maxPlayers, mode, tempo },
    seats,
    spectators: overflowSpectators,
    turnDurationMs: TEMPO_PRESETS[tempo].ms,
    updatedAt: now,
  };
}

export function joinRoom(
  room: RoomState,
  userId: string,
  now: number
): { room: RoomState; ok: boolean; error?: 'KICKED' | 'ALREADY_JOINED'; until?: number } {
  const kickCooldowns = pruneKickCooldowns(room.kickCooldowns, now);
  if (isUserKicked(kickCooldowns, userId, now)) {
    return {
      room: { ...room, kickCooldowns, updatedAt: now },
      ok: false,
      error: 'KICKED',
      until: kickCooldowns[userId],
    };
  }

  // Already seated or spectating? Idempotent success.
  if (
    room.seats.some((s) => s.userId === userId) ||
    room.spectators.some((sp) => sp.userId === userId)
  ) {
    return { room: { ...room, kickCooldowns, updatedAt: now }, ok: true };
  }

  const seats = room.seats.map((s) => ({ ...s }));
  const spectators = [...room.spectators];

  // If in lobby, auto-assign first open seat (prefer truly empty, otherwise replace a bot).
  if (room.screen === 'LOBBY') {
    const emptyIdx = seats.findIndex((s) => s.userId === null);
    const botIdx = emptyIdx === -1 ? seats.findIndex((s) => s.isBot) : -1;
    const targetIdx = emptyIdx !== -1 ? emptyIdx : botIdx;
    if (targetIdx !== -1) {
      seats[targetIdx] = {
        ...seats[targetIdx],
        userId,
        isBot: false,
        alive: true,
        eliminatedReason: undefined,
        streak: 0,
      };
      return {
        room: {
          ...room,
          seats,
          spectators,
          kickCooldowns,
          banner: createBanner(
            {
              userId,
              userFolkName: seats[targetIdx].folkName,
              suffix: `joined as ${seats[targetIdx].folkName}`,
              tone: 'mint',
            },
            now
          ),
          updatedAt: now,
        },
        ok: true,
      };
    }
  }

  // Table full or match already underway -> add as spectator
  spectators.push({ userId, joinedAt: now });
  return {
    room: {
      ...room,
      seats,
      spectators,
      kickCooldowns,
      updatedAt: now,
    },
    ok: true,
  };
}

export function leaveRoom(
  room: RoomState,
  userId: string,
  now: number
): RoomState {
  const seatIdx = room.seats.findIndex((s) => s.userId === userId);
  const spectators = room.spectators.filter((sp) => sp.userId !== userId);
  const seats = room.seats.map((s) => ({ ...s }));

  if (seatIdx === -1) {
    return { ...room, spectators, updatedAt: now };
  }

  if (room.screen === 'LOBBY' || room.screen === 'RESULTS') {
    seats[seatIdx].userId = null;
    seats[seatIdx].isBot = false;
    seats[seatIdx].streak = 0;
    return { ...room, seats, spectators, updatedAt: now };
  }

  // During active gameplay, mark player eliminated so turn flow stays clean
  return eliminateSeat(
    { ...room, spectators },
    seatIdx,
    'LEFT',
    now
  );
}

export function kickParticipant(
  room: RoomState,
  targetUserId: string,
  now: number
): { room: RoomState; until: number } {
  const until = now + KICK_COOLDOWN_MS;
  const kickCooldowns = {
    ...pruneKickCooldowns(room.kickCooldowns, now),
    [targetUserId]: until,
  };

  const kickedSeat = findSeatByUserId(room, targetUserId);
  let next = leaveRoom({ ...room, kickCooldowns }, targetUserId, now);
  next = {
    ...next,
    kickCooldowns,
    banner: createBanner(
      {
        userId: targetUserId,
        userFolkName: kickedSeat?.folkName ?? 'Player',
        suffix: 'removed for 30s',
        tone: 'coral',
      },
      now
    ),
    updatedAt: now,
  };
  return { room: next, until };
}

export function fillLobbyWithBots(room: RoomState, now: number): RoomState {
  const seats = room.seats.map((s) => {
    if (s.userId === null) {
      return {
        ...s,
        userId: `bot-${s.seatIndex}-${getFolkName(s.seatIndex).toLowerCase()}`,
        isBot: true,
        alive: true,
        eliminatedReason: undefined,
      };
    }
    return s;
  });
  return { ...room, seats, updatedAt: now };
}

export function clearBots(room: RoomState, now: number): RoomState {
  const seats = room.seats.map((s) => {
    if (s.isBot) {
      return {
        ...s,
        userId: null,
        isBot: false,
        alive: true,
        eliminatedReason: undefined,
      };
    }
    return s;
  });
  return { ...room, seats, updatedAt: now };
}

export function shuffleArray<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

export function startMatch(
  room: RoomState,
  now: number,
  rng: () => number = Math.random
): {
  room: RoomState;
  secretChits: Record<string, ChitCard>;
  secretHands: Record<string, string[]>;
} {
  const seats = room.seats.map((s) => ({
    ...s,
    alive: s.userId !== null,
    eliminatedReason: undefined,
    eliminatedAt: undefined,
    streak: 0,
    revealedChit: null,
  }));

  const aliveIndices = seats.filter((s) => s.alive).map((s) => s.seatIndex);
  if (aliveIndices.length < 2) {
    return { room: { ...room, updatedAt: now }, secretChits: {}, secretHands: {} };
  }

  // First seated alive player starts the round as initial Caller.
  const starterIdx = aliveIndices[0];
  const baseMs =
    room.config.mode === 'CLASSIC_CHIT'
      ? Math.max(4000, TEMPO_PRESETS[room.config.tempo].ms * 2)
      : TEMPO_PRESETS[room.config.tempo].ms;
  const roundNumber = room.roundNumber + 1;

  const secretChits: Record<string, ChitCard> = {};
  const secretHands: Record<string, string[]> = {};
  let chitsDealt = false;
  let activePrompt: RoundPrompt | null = null;

  if (room.config.mode === 'CHIT') {
    const deck = shuffleArray(CHIT_DECK.slice(0, Math.max(aliveIndices.length, 4)), rng);
    aliveIndices.forEach((seatIdx, i) => {
      const uid = seats[seatIdx].userId;
      if (uid) secretChits[uid] = deck[i % deck.length];
    });
    chitsDealt = true;
    activePrompt = FOLK_PROMPTS[roundNumber % FOLK_PROMPTS.length];
  } else if (room.config.mode === 'CLASSIC_CHIT') {
    // Authentic traditional Ram Sham Jodu Modhu deck: 4 chits of each player's folk name!
    const pool: string[] = [];
    for (const seatIdx of aliveIndices) {
      const label = getFolkName(seatIdx);
      for (let c = 0; c < 4; c++) pool.push(label);
    }
    const shuffled = shuffleArray(pool, rng);
    // Avoid accidentally dealing an instant pre-won 4-of-a-kind hand at start
    aliveIndices.forEach((seatIdx, i) => {
      const uid = seats[seatIdx].userId;
      if (uid) {
        secretHands[uid] = shuffled.slice(i * 4, i * 4 + 4);
      }
    });
    // Avoid accidentally dealing an instant pre-won 4-of-a-kind hand to ANY player at start
    if (aliveIndices.length >= 2) {
      for (let i = 0; i < aliveIndices.length; i++) {
        const uidA = seats[aliveIndices[i]].userId!;
        if (hasFourOfAKind(secretHands[uidA])) {
          const uidB = seats[aliveIndices[(i + 1) % aliveIndices.length]].userId!;
          const handB = secretHands[uidB];
          const swapIdx = handB.findIndex((c) => c !== secretHands[uidA][0]);
          if (swapIdx >= 0) {
            const tmp = secretHands[uidA][0];
            secretHands[uidA][0] = handB[swapIdx];
            handB[swapIdx] = tmp;
          }
        }
      }
    }
    chitsDealt = true;
  }

  const nextRoom: RoomState = {
    ...room,
    screen: 'PLAYING',
    seats,
    roundNumber,
    turnSeq: 1,
    activeSeatIndex: starterIdx,
    turnStartedAt: now,
    turnDurationMs: baseMs,
    rallyCount: 0,
    lastCall: null,
    winnerSeatIndex: null,
    chitsDealt,
    chitsRevealed: false,
    activePrompt,
    promptCounter: room.config.mode === 'CHIT' ? 1 : 0,
    banner: createBanner(
      {
        userId: seats[starterIdx].userId,
        userFolkName: seats[starterIdx].folkName,
        suffix:
          room.config.mode === 'CLASSIC_CHIT'
            ? 'starts passing chits'
            : room.config.mode === 'CHIT'
              ? 'opens Mystery Chits'
              : 'starts the beat',
        tone: 'gold',
      },
      now
    ),
    updatedAt: now,
  };

  return { room: nextRoom, secretChits, secretHands };
}

export function getAliveSeats(room: RoomState): SeatPlayer[] {
  return room.seats.filter((s) => s.userId !== null && s.alive);
}

export function eliminateSeat(
  room: RoomState,
  seatIndex: number,
  reason: EliminationReason,
  now: number,
  secretChits?: Record<string, ChitCard>
): RoomState {
  const seats = room.seats.map((s) => ({ ...s }));
  const target = seats[seatIndex];
  if (!target || !target.alive) return room;

  target.alive = false;
  target.eliminatedReason = reason;
  target.eliminatedAt = now;

  const reasonText: Record<EliminationReason, string> = {
    TIMEOUT: 'missed the beat',
    SELF_CALL: 'called themselves',
    INVALID_TARGET: 'called an invalid seat',
    DESYNC: 'jumped the beat',
    FALSE_CLAIM: 'claimed without 4 matching chits',
    PENALTY: 'took a penalty',
    LEFT: 'left the table',
  };

  const alive = seats.filter((s) => s.userId !== null && s.alive);
  if (alive.length <= 1) {
    const winner = alive[0] ?? null;
    if (winner) {
      winner.score += 1;
    }
    const revealedSeats = seats.map((s) => {
      if (room.config.mode === 'CHIT' && secretChits && s.userId && secretChits[s.userId]) {
        return { ...s, revealedChit: secretChits[s.userId] };
      }
      return s;
    });
    return {
      ...room,
      seats: revealedSeats,
      screen: 'RESULTS',
      winnerSeatIndex: winner ? winner.seatIndex : null,
      chitsRevealed: room.config.mode === 'CHIT',
      banner: winner
        ? createBanner(
            {
              userId: winner.userId,
              userFolkName: winner.folkName,
              suffix: `wins as ${winner.folkName}!`,
              tone: 'gold',
            },
            now
          )
        : createBanner(
            {
              prefix: 'Round ended',
              tone: 'coral',
            },
            now
          ),
      updatedAt: now,
    };
  }

  // Advance turn to the next alive seat clockwise
  let nextActive = room.activeSeatIndex;
  if (seatIndex === room.activeSeatIndex || !seats[room.activeSeatIndex]?.alive) {
    const total = seats.length;
    for (let step = 1; step <= total; step++) {
      const candidate = (seatIndex + step) % total;
      if (seats[candidate].userId !== null && seats[candidate].alive) {
        nextActive = candidate;
        break;
      }
    }
  }

  const baseMs = TEMPO_PRESETS[room.config.tempo].ms;
  const turnDurationMs = computeTurnWindowMs(baseMs, room.rallyCount);

  return {
    ...room,
    seats,
    activeSeatIndex: nextActive,
    turnSeq: room.turnSeq + 1,
    turnStartedAt: now,
    turnDurationMs,
    banner: createBanner(
      {
        userId: target.userId,
        userFolkName: target.folkName,
        suffix: `OUT · ${reasonText[reason]}`,
        tone: 'coral',
      },
      now
    ),
    updatedAt: now,
  };
}

export function applyCallAction(
  room: RoomState,
  callerUserId: string,
  targetSeatIndex: number,
  turnSeq: number,
  now: number,
  secretChits?: Record<string, ChitCard>,
  roundNumber?: number
): { room: RoomState; outcome: 'PASSED' | 'ELIMINATED' | 'IGNORED'; reason?: EliminationReason } {
  if (room.screen !== 'PLAYING') {
    return { room, outcome: 'IGNORED' };
  }

  const callerSeat = findSeatByUserId(room, callerUserId);
  if (!callerSeat || !callerSeat.alive) {
    return { room, outcome: 'IGNORED' };
  }

  // Wrong-round call violation -> OUT
  if (roundNumber !== undefined && roundNumber !== room.roundNumber) {
    return {
      room: eliminateSeat(room, callerSeat.seatIndex, 'DESYNC', now, secretChits),
      outcome: 'ELIMINATED',
      reason: 'DESYNC',
    };
  }

  // Turn desync check (ignoring rapid taps during the first 260ms grace window after turn handoff)
  const elapsed = now - room.turnStartedAt;
  if (callerSeat.seatIndex !== room.activeSeatIndex || turnSeq !== room.turnSeq) {
    if (elapsed < TURN_DESYNC_GRACE_MS) {
      return { room, outcome: 'IGNORED' };
    }
    return {
      room: eliminateSeat(room, callerSeat.seatIndex, 'DESYNC', now, secretChits),
      outcome: 'ELIMINATED',
      reason: 'DESYNC',
    };
  }

  // Self-call violation
  if (targetSeatIndex === callerSeat.seatIndex) {
    return {
      room: eliminateSeat(room, callerSeat.seatIndex, 'SELF_CALL', now, secretChits),
      outcome: 'ELIMINATED',
      reason: 'SELF_CALL',
    };
  }

  // Invalid or eliminated target violation
  const targetSeat = room.seats[targetSeatIndex];
  if (!targetSeat || !targetSeat.userId || !targetSeat.alive) {
    return {
      room: eliminateSeat(room, callerSeat.seatIndex, 'INVALID_TARGET', now, secretChits),
      outcome: 'ELIMINATED',
      reason: 'INVALID_TARGET',
    };
  }

  // Valid rhythm pass!
  const seats = room.seats.map((s) => ({ ...s }));
  seats[callerSeat.seatIndex].streak += 1;
  seats[callerSeat.seatIndex].lastPassedAt = now;

  const rallyCount = room.rallyCount + 1;
  const bestRally = Math.max(room.bestRally, rallyCount);
  const baseMs = TEMPO_PRESETS[room.config.tempo].ms;
  const turnDurationMs = computeTurnWindowMs(baseMs, rallyCount);

  return {
    room: {
      ...room,
      seats,
      activeSeatIndex: targetSeatIndex,
      turnSeq: room.turnSeq + 1,
      turnStartedAt: now,
      turnDurationMs,
      rallyCount,
      bestRally,
      lastCall: {
        fromSeat: callerSeat.seatIndex,
        toSeat: targetSeatIndex,
        fromName: callerSeat.folkName,
        toName: targetSeat.folkName,
        at: now,
        seq: room.turnSeq + 1,
      },
      banner: createBanner(
        {
          userId: callerSeat.userId,
          userFolkName: callerSeat.folkName,
          middle: '→',
          targetUserId: targetSeat.userId,
          targetFolkName: targetSeat.folkName,
          tone: 'mint',
        },
        now
      ),
      updatedAt: now,
    },
    outcome: 'PASSED',
  };
}

export function applyTimeoutIfExpired(
  room: RoomState,
  now: number,
  secretChits?: Record<string, ChitCard>
): { room: RoomState; timedOut: boolean } {
  if (room.screen !== 'PLAYING') return { room, timedOut: false };
  if (now - room.turnStartedAt < room.turnDurationMs) {
    return { room, timedOut: false };
  }
  return {
    room: eliminateSeat(room, room.activeSeatIndex, 'TIMEOUT', now, secretChits),
    timedOut: true,
  };
}

export function triggerNextPrompt(room: RoomState, now: number): RoomState {
  const nextIndex = (room.promptCounter) % FOLK_PROMPTS.length;
  const prompt = FOLK_PROMPTS[nextIndex];
  return {
    ...room,
    activePrompt: prompt,
    promptCounter: room.promptCounter + 1,
    banner: createBanner(
      {
        prefix: `Prompt: ${prompt.title}`,
        tone: 'gold',
      },
      now
    ),
    updatedAt: now,
  };
}

export function revealAllChits(
  room: RoomState,
  secretChits: Record<string, ChitCard>,
  now: number
): RoomState {
  const seats = room.seats.map((s) => ({
    ...s,
    revealedChit:
      s.userId && secretChits[s.userId] ? secretChits[s.userId] : s.revealedChit ?? null,
  }));
  return {
    ...room,
    seats,
    chitsRevealed: true,
    banner: createBanner(
      {
        prefix: 'All Mystery Chits revealed!',
        tone: 'gold',
      },
      now
    ),
    updatedAt: now,
  };
}

export function returnToLobby(room: RoomState, now: number): RoomState {
  const seats = room.seats.map((s) => ({
    ...s,
    alive: s.userId !== null,
    eliminatedReason: undefined,
    eliminatedAt: undefined,
    streak: 0,
    revealedChit: null,
  }));
  return {
    ...room,
    screen: 'LOBBY',
    seats,
    turnSeq: 0,
    rallyCount: 0,
    lastCall: null,
    winnerSeatIndex: null,
    chitsDealt: false,
    chitsRevealed: false,
    activePrompt: null,
    banner: null,
    updatedAt: now,
  };
}

/**
 * Strip private chit data before broadcasting public room state over Free4Talk / BroadcastChannel.
 */
export function projectPublicState(room: RoomState): RoomState {
  if (room.chitsRevealed) return room;
  return {
    ...room,
    seats: room.seats.map((s) => ({
      ...s,
      revealedChit: null,
    })),
  };
}

export function pickBotTargetSeat(
  room: RoomState,
  botSeatIndex: number,
  rng: () => number = Math.random
): number | null {
  const validTargets = room.seats.filter(
    (s) => s.userId !== null && s.alive && s.seatIndex !== botSeatIndex
  );
  if (validTargets.length === 0) return null;
  const pick = validTargets[Math.floor(rng() * validTargets.length)];
  return pick.seatIndex;
}

export function hasFourOfAKind(hand: readonly string[] | undefined): boolean {
  if (!hand || hand.length !== 4) return false;
  return hand.every((card) => card === hand[0]);
}

export function getNextAliveSeatIndex(room: RoomState, fromSeatIndex: number): number {
  const total = room.seats.length;
  for (let step = 1; step <= total; step++) {
    const candidate = (fromSeatIndex + step) % total;
    if (room.seats[candidate]?.userId && room.seats[candidate].alive) {
      return candidate;
    }
  }
  return fromSeatIndex;
}

/**
 * Passes 1 chosen chit clockwise from the active player to the next alive seat.
 */
export function applyChitPass(
  room: RoomState,
  secretHands: Record<string, string[]>,
  actorUserId: string,
  cardIndex: number,
  turnSeq: number,
  now: number,
  roundNumber?: number
): {
  room: RoomState;
  secretHands: Record<string, string[]>;
  outcome: 'PASSED' | 'ELIMINATED' | 'IGNORED';
  winnerFound?: boolean;
} {
  if (room.screen !== 'PLAYING' || room.config.mode !== 'CLASSIC_CHIT') {
    return { room, secretHands, outcome: 'IGNORED' };
  }
  const actorSeat = findSeatByUserId(room, actorUserId);
  if (!actorSeat || !actorSeat.alive) {
    return { room, secretHands, outcome: 'IGNORED' };
  }
  if (roundNumber !== undefined && roundNumber !== room.roundNumber) {
    return {
      room: eliminateSeat(room, actorSeat.seatIndex, 'DESYNC', now),
      secretHands,
      outcome: 'ELIMINATED',
    };
  }
  if (actorSeat.seatIndex !== room.activeSeatIndex || turnSeq !== room.turnSeq) {
    return { room, secretHands, outcome: 'IGNORED' };
  }

  const hand = [...(secretHands[actorUserId] ?? [])];
  if (cardIndex < 0 || cardIndex >= hand.length) {
    return { room, secretHands, outcome: 'IGNORED' };
  }

  const nextSeatIdx = getNextAliveSeatIndex(room, actorSeat.seatIndex);
  const nextSeat = room.seats[nextSeatIdx];
  if (!nextSeat || !nextSeat.userId || nextSeatIdx === actorSeat.seatIndex) {
    return { room, secretHands, outcome: 'IGNORED' };
  }

  const [passedCard] = hand.splice(cardIndex, 1);
  const nextHands: Record<string, string[]> = { ...secretHands };
  const receiverHand = [...(secretHands[nextSeat.userId] ?? [])];
  // 1-for-1 clockwise swap keeps every player at strictly 4 chits without hand-size drift.
  if (receiverHand.length > 0) {
    const returnIdx = pickBotChitIndexToPass(receiverHand, passedCard);
    const [returnCard] = receiverHand.splice(returnIdx, 1);
    receiverHand.push(passedCard);
    if (returnCard) hand.push(returnCard);
  } else {
    receiverHand.push(passedCard);
  }

  nextHands[actorUserId] = hand;
  nextHands[nextSeat.userId] = receiverHand;

  const seats = room.seats.map((s) => ({ ...s }));
  seats[actorSeat.seatIndex].streak += 1;
  const rallyCount = room.rallyCount + 1;
  const bestRally = Math.max(room.bestRally, rallyCount);

  return {
    room: {
      ...room,
      seats,
      activeSeatIndex: nextSeatIdx,
      turnSeq: room.turnSeq + 1,
      turnStartedAt: now,
      rallyCount,
      bestRally,
      lastCall: {
        fromSeat: actorSeat.seatIndex,
        toSeat: nextSeatIdx,
        fromName: actorSeat.folkName,
        toName: nextSeat.folkName,
        at: now,
        seq: room.turnSeq + 1,
      },
      banner: createBanner(
        {
          userId: actorSeat.userId,
          userFolkName: actorSeat.folkName,
          middle: 'passed chit →',
          targetUserId: nextSeat.userId,
          targetFolkName: nextSeat.folkName,
          tone: 'mint',
        },
        now
      ),
      updatedAt: now,
    },
    secretHands: nextHands,
    outcome: 'PASSED',
    winnerFound: hasFourOfAKind(hand) || hasFourOfAKind(receiverHand),
  };
}

export function applyChitClaim(
  room: RoomState,
  secretHands: Record<string, string[]>,
  claimerUserId: string,
  now: number,
  roundNumber?: number
): { room: RoomState; won: boolean } {
  if (room.screen !== 'PLAYING' || room.config.mode !== 'CLASSIC_CHIT') {
    return { room, won: false };
  }
  const seat = findSeatByUserId(room, claimerUserId);
  if (!seat || !seat.alive) return { room, won: false };
  if (roundNumber !== undefined && roundNumber !== room.roundNumber) {
    return {
      room: eliminateSeat(room, seat.seatIndex, 'DESYNC', now),
      won: false,
    };
  }

  const hand = secretHands[claimerUserId];
  if (hasFourOfAKind(hand)) {
    const seats = room.seats.map((s) => ({
      ...s,
      score: s.seatIndex === seat.seatIndex ? s.score + 1 : s.score,
    }));
    return {
      room: {
        ...room,
        seats,
        screen: 'RESULTS',
        winnerSeatIndex: seat.seatIndex,
        chitsRevealed: true,
        banner: createBanner(
          {
            userId: seat.userId,
            userFolkName: seat.folkName,
            suffix: `matched 4× ${hand![0]}!`,
            tone: 'gold',
          },
          now
        ),
        updatedAt: now,
      },
      won: true,
    };
  }

  // False claim penalty -> OUT!
  return {
    room: eliminateSeat(room, seat.seatIndex, 'FALSE_CLAIM', now),
    won: false,
  };
}

/**
 * Smart bot heuristic: keeps the most frequent chit name and passes an odd/unwanted chit.
 */
export function pickBotChitIndexToPass(
  hand: readonly string[],
  avoidCard?: string
): number {
  if (hand.length === 0) return 0;
  const counts: Record<string, number> = {};
  for (const c of hand) counts[c] = (counts[c] ?? 0) + 1;
  let bestIdx = 0;
  let lowestCount = Infinity;
  hand.forEach((c, idx) => {
    const weight = (counts[c] ?? 1) + (avoidCard && c === avoidCard ? 0.4 : 0);
    if (weight < lowestCount) {
      lowestCount = weight;
      bestIdx = idx;
    }
  });
  return bestIdx;
}

export function formatEliminationReason(reason?: EliminationReason): string {
  switch (reason) {
    case 'TIMEOUT':
      return 'Too slow';
    case 'SELF_CALL':
      return 'Self-call';
    case 'INVALID_TARGET':
      return 'Invalid target';
    case 'DESYNC':
      return 'Out of turn';
    case 'FALSE_CLAIM':
      return 'False claim';
    case 'PENALTY':
      return 'Penalty';
    case 'LEFT':
      return 'Left';
    default:
      return 'Out';
  }
}

export function formatModeLabel(
  mode: RoomState['config']['mode'],
  compact = false
): string {
  switch (mode) {
    case 'CLASSIC_CHIT':
      return compact ? 'Classic Chits' : 'Classic Chits (4×4)';
    case 'CHIT':
      return compact ? 'Mystery' : 'Mystery Chits';
    default:
      return compact ? 'Rhythm' : 'Rhythm Call-Out';
  }
}

