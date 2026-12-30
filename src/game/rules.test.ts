import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyCallAction,
  applyTimeoutIfExpired,
  computeTurnWindowMs,
  createInitialRoom,
  eliminateSeat,
  fillLobbyWithBots,
  getFolkName,
  getFolkNameBn,
  getKickRemainingSec,
  isStaleRoom,
  isUserKicked,
  joinRoom,
  kickParticipant,
  KICK_COOLDOWN_MS,
  leaveRoom,
  projectPublicState,
  resolveOwnerId,
  STALE_ROOM_TTL_MS,
  startMatch,
  updateLobbyConfig,
} from './rules';

test('assigns classic Bengali folk role labels for 2-6 seats', () => {
  assert.deepEqual(
    [0, 1, 2, 3, 4, 5].map(getFolkName),
    ['Ram', 'Sham', 'Jodu', 'Modhu', 'Hari', 'Bolai']
  );
  assert.deepEqual(
    [0, 1, 2, 3, 4, 5].map(getFolkNameBn),
    ['রাম', 'শ্যাম', 'যদু', 'মধু', 'হরি', 'বলাই']
  );
});

test('resolveOwnerId waits for PARTICIPANT_LIST before lowest-ID fallback', () => {
  assert.equal(resolveOwnerId(true, { id: 'u2' }, [], false), null);
  assert.equal(
    resolveOwnerId(true, { id: 'u2', role: 'OWNER' }, [], false),
    'u2'
  );
  assert.equal(
    resolveOwnerId(true, { id: 'u2' }, [{ id: 'u2' }, { id: 'u1' }], true),
    'u1'
  );
});

test('joinRoom auto-assigns first open seat and overflows to spectators', () => {
  const now = 1000;
  let room = createInitialRoom('r1', 'host', now, { maxPlayers: 4 });
  assert.equal(room.seats[0].userId, 'host');
  assert.equal(room.seats[0].folkName, 'Ram');
  assert.equal(room.seats[0].folkBn, 'রাম');

  room = joinRoom(room, 'p2', now).room;
  room = joinRoom(room, 'p3', now).room;
  room = joinRoom(room, 'p4', now).room;
  assert.equal(room.seats[1].userId, 'p2');
  assert.equal(room.seats[2].userId, 'p3');
  assert.equal(room.seats[3].userId, 'p4');
  assert.equal(room.spectators.length, 0);

  room = joinRoom(room, 'p5', now).room;
  assert.equal(room.spectators.length, 1);
  assert.equal(room.spectators[0].userId, 'p5');
});

test('kickParticipant enforces authoritative 30-second rejoin cooldown', () => {
  const t0 = 10_000;
  let room = createInitialRoom('r1', 'host', t0, { maxPlayers: 4 });
  room = joinRoom(room, 'p2', t0).room;

  const kicked = kickParticipant(room, 'p2', t0);
  room = kicked.room;
  assert.equal(kicked.until, t0 + KICK_COOLDOWN_MS);
  assert.equal(isUserKicked(room.kickCooldowns, 'p2', t0 + 1000), true);
  assert.equal(getKickRemainingSec(room.kickCooldowns, 'p2', t0 + 1000), 29);

  const denied = joinRoom(room, 'p2', t0 + 5000);
  assert.equal(denied.ok, false);
  assert.equal(denied.error, 'KICKED');

  const allowed = joinRoom(room, 'p2', t0 + KICK_COOLDOWN_MS + 1);
  assert.equal(allowed.ok, true);
  assert.equal(allowed.room.seats[1].userId, 'p2');
});

test('rhythm call-out starts with first seated player, uses 2.2s classic timer, and ramps speed', () => {
  const t0 = 5000;
  let room = createInitialRoom('r1', 'host', t0, { maxPlayers: 4, tempo: 'classic' });
  room = fillLobbyWithBots(room, t0);
  const started = startMatch(room, t0);
  room = started.room;
  assert.equal(room.activeSeatIndex, 0);
  assert.equal(room.turnDurationMs, 2200);

  const res1 = applyCallAction(room, 'host', 1, room.turnSeq, t0 + 400, undefined, room.roundNumber);
  assert.equal(res1.outcome, 'PASSED');
  assert.equal(res1.room.activeSeatIndex, 1);
  assert.equal(res1.room.rallyCount, 1);
  assert.equal(res1.room.lastCall?.fromName, 'Ram');
  assert.equal(res1.room.lastCall?.toName, 'Sham');

  assert.equal(computeTurnWindowMs(2200, 0), 2200);
  assert.equal(computeTurnWindowMs(2200, 4), 2080);
  assert.equal(computeTurnWindowMs(2200, 100), 1150);
});

test('calling self, invalid target, timeout, wrong round, or desync eliminates player', () => {
  const t0 = 10_000;
  let room = createInitialRoom('r1', 'host', t0, { maxPlayers: 4 });
  room = fillLobbyWithBots(room, t0);

  // Self-call
  let match = startMatch(room, t0).room;
  const selfRes = applyCallAction(match, 'host', 0, match.turnSeq, t0 + 500, undefined, match.roundNumber);
  assert.equal(selfRes.outcome, 'ELIMINATED');
  assert.equal(selfRes.reason, 'SELF_CALL');

  // Wrong round call
  match = startMatch(room, t0).room;
  const wrongRoundRes = applyCallAction(match, 'host', 1, match.turnSeq, t0 + 500, undefined, match.roundNumber + 5);
  assert.equal(wrongRoundRes.outcome, 'ELIMINATED');
  assert.equal(wrongRoundRes.reason, 'DESYNC');

  // Invalid / eliminated target
  match = startMatch(room, t0).room;
  match = eliminateSeat(match, 2, 'TIMEOUT', t0 + 100);
  match = { ...match, activeSeatIndex: 0, turnSeq: 5, turnStartedAt: t0 + 200 };
  const invRes = applyCallAction(match, 'host', 2, 5, t0 + 600, undefined, match.roundNumber);
  assert.equal(invRes.outcome, 'ELIMINATED');
  assert.equal(invRes.reason, 'INVALID_TARGET');

  // Timeout at 2.2s
  match = startMatch(room, t0).room;
  assert.equal(applyTimeoutIfExpired(match, t0 + 1800).timedOut, false);
  const expired = applyTimeoutIfExpired(match, t0 + 2205);
  assert.equal(expired.timedOut, true);
  assert.equal(expired.room.seats[0].eliminatedReason, 'TIMEOUT');

  // Desync after grace window
  match = startMatch(room, t0).room;
  const bot1Id = match.seats[1].userId!;
  const desync = applyCallAction(match, bot1Id, 2, match.turnSeq, t0 + 500, undefined, match.roundNumber);
  assert.equal(desync.outcome, 'ELIMINATED');
  assert.equal(desync.reason, 'DESYNC');
});

test('last player standing wins and PRIVATE_CHIT roles stay hidden in public sync', () => {
  const t0 = 2000;
  let room = createInitialRoom('r1', 'host', t0, { maxPlayers: 4, mode: 'CHIT' });
  room = joinRoom(room, 'p2', t0).room;
  const { room: started, secretChits } = startMatch(room, t0);
  assert.equal(Object.keys(secretChits).length, 2);
  assert.equal(started.chitsDealt, true);

  const pub = projectPublicState(started);
  assert.equal(pub.seats.every((s) => !s.revealedChit), true);

  const ended = eliminateSeat(started, 1, 'PENALTY', t0 + 500, secretChits);
  assert.equal(ended.screen, 'RESULTS');
  assert.equal(ended.winnerSeatIndex, 0);
  assert.equal(ended.chitsRevealed, true);
  assert.ok(ended.seats[0].revealedChit);
  assert.equal(ended.seats[0].score, 1);
});

import {
  applyChitClaim,
  applyChitPass,
  formatModeLabel,
  hasFourOfAKind,
} from './rules';

test('Classic 4-Chit mode deals 4 cards each, swaps clockwise, and enforces true vs false claims', () => {
  const t0 = 8000;
  let room = createInitialRoom('r1', 'host', t0, { maxPlayers: 4, mode: 'CLASSIC_CHIT' });
  room = fillLobbyWithBots(room, t0);
  const { room: started, secretHands } = startMatch(room, t0);
  assert.equal(Object.keys(secretHands).length, 4);
  assert.equal(secretHands['host'].length, 4);

  // Valid pass keeps everyone strictly at 4 cards and advances turn clockwise
  const passRes = applyChitPass(started, secretHands, 'host', 0, started.turnSeq, t0 + 500, started.roundNumber);
  assert.equal(passRes.outcome, 'PASSED');
  assert.equal(passRes.secretHands['host'].length, 4);
  assert.equal(passRes.secretHands[started.seats[1].userId!].length, 4);
  assert.equal(passRes.room.activeSeatIndex, 1);

  // Empty receiver hand guard does not inject undefined into actor hand
  const sparseHands = { ...secretHands, [started.seats[1].userId!]: [] } as Record<string, string[]>;
  const safeSwap = applyChitPass(started, sparseHands, 'host', 0, started.turnSeq, t0 + 500, started.roundNumber);
  assert.equal(safeSwap.outcome, 'PASSED');
  assert.equal(safeSwap.secretHands['host'].every(Boolean), true);

  // Even with deterministic RNG that keeps deck sorted (causing instant 4-of-a-kind), NO player starts won
  const sortedDeal = startMatch(room, t0, () => 0.9999);
  for (const hand of Object.values(sortedDeal.secretHands)) {
    assert.equal(hasFourOfAKind(hand), false);
  }

  // True 4-of-a-kind claim wins immediately
  const winningHands = { ...passRes.secretHands, host: ['Ram', 'Ram', 'Ram', 'Ram'] };
  assert.equal(hasFourOfAKind(winningHands['host']), true);
  const winClaim = applyChitClaim(passRes.room, winningHands, 'host', t0 + 900, passRes.room.roundNumber);
  assert.equal(winClaim.won, true);
  assert.equal(winClaim.room.screen, 'RESULTS');
  assert.equal(winClaim.room.winnerSeatIndex, 0);

  // False claim eliminates claimer
  const badHands = { ...passRes.secretHands, host: ['Ram', 'Sham', 'Jodu', 'Modhu'] };
  const badClaim = applyChitClaim(passRes.room, badHands, 'host', t0 + 900, passRes.room.roundNumber);
  assert.equal(badClaim.won, false);
  assert.equal(badClaim.room.seats[0].alive, false);
  assert.equal(badClaim.room.seats[0].eliminatedReason, 'FALSE_CLAIM');

  // Kick banner preserves kicked player's folk name
  const kicked = kickParticipant(started, started.seats[1].userId!, t0 + 1000);
  assert.equal(kicked.room.banner?.userFolkName, 'Sham');
});

test('formatModeLabel returns accurate labels for all three modes', () => {
  assert.equal(formatModeLabel('RHYTHM'), 'Rhythm Call-Out');
  assert.equal(formatModeLabel('CLASSIC_CHIT'), 'Classic Chits (4×4)');
  assert.equal(formatModeLabel('CLASSIC_CHIT', true), 'Classic Chits');
  assert.equal(formatModeLabel('CHIT'), 'Mystery Chits');
});

test('updateLobbyConfig clamps players between 2 and 6 and handles stale room TTL', () => {
  const t0 = 5000;
  let room = createInitialRoom('r1', 'host', t0, { maxPlayers: 6 });
  room = joinRoom(room, 'p2', t0).room;
  room = updateLobbyConfig(room, { maxPlayers: 1 }, t0);
  assert.equal(room.config.maxPlayers, 2);
  room = updateLobbyConfig(room, { maxPlayers: 12 }, t0);
  assert.equal(room.config.maxPlayers, 6);
  assert.equal(isStaleRoom(t0, t0 + STALE_ROOM_TTL_MS - 100), false);
  assert.equal(isStaleRoom(t0, t0 + STALE_ROOM_TTL_MS + 100), true);
  room = leaveRoom(room, 'p2', t0);
  assert.equal(room.seats[1].userId, null);
});
