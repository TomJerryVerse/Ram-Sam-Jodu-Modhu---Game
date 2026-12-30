import { useCallback, useEffect, useRef, useState } from 'react';
import { EventBanner } from './components/EventBanner';
import { GameTable } from './components/GameTable';
import { LobbyScreen } from './components/LobbyScreen';
import { ResultsModal } from './components/ResultsModal';
import { RulesModal } from './components/RulesModal';
import { TitleScreen } from './components/TitleScreen';
import { f4tSdk } from './free4talk/sdk';
import {
  HEARTBEAT_INTERVAL_MS,
  applyCallAction,
  applyChitClaim,
  applyChitPass,
  applyTimeoutIfExpired,
  clearBots,
  createInitialRoom,
  eliminateSeat,
  fillLobbyWithBots,
  hasFourOfAKind,
  joinRoom,
  kickParticipant,
  leaveRoom,
  pickBotChitIndexToPass,
  pickBotTargetSeat,
  projectPublicState,
  returnToLobby,
  revealAllChits,
  startMatch,
  triggerNextPrompt,
  updateLobbyConfig,
} from './game/rules';
import { soundEngine } from './game/sound';
import {
  getLocalUserId,
  loadStoredLocalRoom,
  localRoomBus,
  persistLocalRoom,
} from './game/transport';
import type {
  AppScreen,
  ChitCard,
  DisplayMode,
  GameMode,
  NetMessage,
  PlaySource,
  RoomState,
  TempoKey,
} from './game/types';

export default function App() {
  const [inFree4Talk, setInFree4Talk] = useState(f4tSdk.inFree4Talk);
  const [hasParticipantList, setHasParticipantList] = useState(
    f4tSdk.hasParticipantList
  );
  const [displayMode, setDisplayMode] = useState<DisplayMode>(f4tSdk.displayMode);
  const [f4tMeId, setF4tMeId] = useState<string | null>(f4tSdk.me?.id ?? null);
  const [f4tIsHost, setF4tIsHost] = useState(f4tSdk.isHost());

  const localUserIdRef = useRef<string>(getLocalUserId());
  const myUserId = inFree4Talk && f4tMeId ? f4tMeId : localUserIdRef.current;

  const [playSource, setPlaySource] = useState<PlaySource>('SOLO');
  const [screen, setScreen] = useState<AppScreen>('TITLE');
  const [room, setRoom] = useState<RoomState | null>(null);
  const [liveLobby, setLiveLobby] = useState<RoomState | null>(() =>
    loadStoredLocalRoom()
  );
  const [myChit, setMyChit] = useState<ChitCard | null>(null);
  const [myHand, setMyHand] = useState<string[]>([]);
  const [showRules, setShowRules] = useState(false);
  const [contentLang, setContentLang] = useState<'bn' | 'en'>(() => {
    try {
      return localStorage.getItem('rsjm_lang') === 'en' ? 'en' : 'bn';
    } catch {
      return 'bn';
    }
  });
  const [selectedMode, setSelectedMode] = useState<GameMode>('RHYTHM');
  const [selectedTempo, setSelectedTempo] = useState<TempoKey>('classic');
  const [muted, setMuted] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const handleSetContentLang = useCallback((lang: 'bn' | 'en') => {
    setContentLang(lang);
    try {
      localStorage.setItem('rsjm_lang', lang);
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleToggleContentLang = useCallback(() => {
    setContentLang((prev) => {
      const next = prev === 'bn' ? 'en' : 'bn';
      try {
        localStorage.setItem('rsjm_lang', next);
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const roomRef = useRef<RoomState | null>(null);
  const screenRef = useRef<AppScreen>('TITLE');
  const playSourceRef = useRef<PlaySource>('SOLO');
  const secretChitsRef = useRef<Record<string, ChitCard>>({});
  const secretHandsRef = useRef<Record<string, string[]>>({});
  const myUserIdRef = useRef<string>(myUserId);

  roomRef.current = room;
  screenRef.current = screen;
  playSourceRef.current = playSource;
  myUserIdRef.current = myUserId;

  const isCurrentHost =
    playSource === 'SOLO'
      ? true
      : inFree4Talk
        ? f4tIsHost
        : room
          ? room.hostId === myUserId
          : true;

  useEffect(() => {
    if (screen === 'TITLE' || screen === 'LOBBY') {
      document.body.dataset.state = 'title';
    } else if (screen === 'PLAYING') {
      document.body.dataset.state = 'playing';
    } else {
      document.body.dataset.state = 'gameover';
    }
  }, [screen]);

  useEffect(() => {
    if (screen !== 'TITLE') return;
    const id = window.setInterval(() => setNowMs(Date.now()), 500);
    return () => window.clearInterval(id);
  }, [screen]);

  const broadcastRoomState = useCallback(
    (nextRoom: RoomState, eventType: 'LOBBY_SYNC' | 'STATE_SYNC' = 'STATE_SYNC') => {
      const publicState = projectPublicState(nextRoom);
      if (playSourceRef.current === 'F4T' && f4tSdk.inFree4Talk) {
        f4tSdk.broadcast({ type: eventType, room: publicState }, 'TCP');
      } else if (playSourceRef.current === 'LOCAL') {
        persistLocalRoom(publicState);
        localRoomBus.send(myUserIdRef.current, '*', {
          type: eventType,
          room: publicState,
        });
      }
    },
    []
  );

  const sendSecretChits = useCallback(
    (nextRoom: RoomState, chits: Record<string, ChitCard>) => {
      const uid = myUserIdRef.current;
      setMyChit(chits[uid] ?? null);

      if (playSourceRef.current === 'F4T' && f4tSdk.inFree4Talk) {
        for (const [targetId, chit] of Object.entries(chits)) {
          if (targetId !== uid && !targetId.startsWith('bot-')) {
            f4tSdk.sendTo(
              targetId,
              { type: 'PRIVATE_CHIT', roundNumber: nextRoom.roundNumber, chit },
              'TCP'
            );
          }
        }
      } else if (playSourceRef.current === 'LOCAL') {
        for (const [targetId, chit] of Object.entries(chits)) {
          if (targetId !== uid && !targetId.startsWith('bot-')) {
            localRoomBus.send(uid, targetId, {
              type: 'PRIVATE_CHIT',
              roundNumber: nextRoom.roundNumber,
              chit,
            });
          }
        }
      }
    },
    []
  );

  const sendSecretHands = useCallback(
    (nextRoom: RoomState, hands: Record<string, string[]>) => {
      const uid = myUserIdRef.current;
      setMyHand(hands[uid] ? [...hands[uid]] : []);

      if (playSourceRef.current === 'F4T' && f4tSdk.inFree4Talk) {
        for (const [targetId, hand] of Object.entries(hands)) {
          if (targetId !== uid && !targetId.startsWith('bot-')) {
            f4tSdk.sendTo(
              targetId,
              { type: 'PRIVATE_CHIT_HAND', roundNumber: nextRoom.roundNumber, hand },
              'TCP'
            );
          }
        }
      } else if (playSourceRef.current === 'LOCAL') {
        for (const [targetId, hand] of Object.entries(hands)) {
          if (targetId !== uid && !targetId.startsWith('bot-')) {
            localRoomBus.send(uid, targetId, {
              type: 'PRIVATE_CHIT_HAND',
              roundNumber: nextRoom.roundNumber,
              hand,
            });
          }
        }
      }
    },
    []
  );

  const commitAuthoritativeRoom = useCallback(
    (nextRoom: RoomState, eventType: 'LOBBY_SYNC' | 'STATE_SYNC' = 'STATE_SYNC') => {
      const prev = roomRef.current;
      roomRef.current = nextRoom;
      setRoom(nextRoom);
      setLiveLobby(nextRoom);

      if (nextRoom.screen === 'RESULTS' && prev?.screen !== 'RESULTS') {
        soundEngine.playVictory();
      } else if (
        nextRoom.banner?.tone === 'coral' &&
        nextRoom.banner.id !== prev?.banner?.id
      ) {
        soundEngine.playElimination();
      } else if (
        nextRoom.rallyCount > (prev?.rallyCount ?? 0) &&
        nextRoom.screen === 'PLAYING'
      ) {
        soundEngine.playCallPass(nextRoom.rallyCount);
      }

      if (screenRef.current !== 'TITLE') {
        setScreen(nextRoom.screen);
      }

      if (playSourceRef.current !== 'SOLO') {
        broadcastRoomState(nextRoom, eventType);
      }
    },
    [broadcastRoomState]
  );

  const handleIncomingMessage = useCallback(
    (fromId: string, msg: NetMessage) => {
      const current = roomRef.current;
      const uid = myUserIdRef.current;
      const hostNow =
        playSourceRef.current === 'SOLO'
          ? true
          : f4tSdk.inFree4Talk
            ? f4tSdk.isHost()
            : current
              ? current.hostId === uid
              : false;

      if (msg.type === 'LOBBY_SYNC' || msg.type === 'STATE_SYNC') {
        if (!hostNow || msg.room.hostId !== uid) {
          setLiveLobby(msg.room);
          const amInside =
            msg.room.seats.some((s) => s.userId === uid) ||
            msg.room.spectators.some((sp) => sp.userId === uid);
          if (amInside) {
            roomRef.current = msg.room;
            setRoom(msg.room);
            setScreen(msg.room.screen);
          } else if (screenRef.current !== 'TITLE') {
            roomRef.current = null;
            setRoom(null);
            setMyChit(null);
            setMyHand([]);
            setScreen('TITLE');
          }
        }
        return;
      }

      if (msg.type === 'LOBBY_CLOSED') {
        if (liveLobby?.roomId === msg.roomId || current?.roomId === msg.roomId) {
          setLiveLobby(null);
          if (screenRef.current !== 'TITLE' && current?.roomId === msg.roomId) {
            setRoom(null);
            setMyChit(null);
            setMyHand([]);
            setScreen('TITLE');
          }
        }
        return;
      }

      if (msg.type === 'PRIVATE_CHIT') {
        if (current && fromId && fromId !== current.hostId) return;
        if (current && msg.roundNumber < current.roundNumber) return;
        setMyChit(msg.chit);
        soundEngine.playChitFlip();
        return;
      }

      if (msg.type === 'PRIVATE_CHIT_HAND') {
        if (current && fromId && fromId !== current.hostId) return;
        if (current && msg.roundNumber < current.roundNumber) return;
        setMyHand(msg.hand);
        soundEngine.playChitFlip();
        return;
      }

      if (msg.type === 'KICK_NOTICE') {
        setRoom(null);
        roomRef.current = null;
        setMyChit(null);
        setMyHand([]);
        setScreen('TITLE');
        setNowMs(Date.now());
        return;
      }

      if (!hostNow || !current) return;
      const senderId = fromId;
      if (!senderId) return;

      if (msg.type === 'REQ_SYNC') {
        const pub = projectPublicState(current);
        if (f4tSdk.inFree4Talk && playSourceRef.current === 'F4T') {
          f4tSdk.sendTo(senderId, { type: 'LOBBY_SYNC', room: pub }, 'TCP');
        } else if (playSourceRef.current === 'LOCAL') {
          localRoomBus.send(uid, senderId, { type: 'LOBBY_SYNC', room: pub });
        }
        return;
      }

      if (msg.type === 'REQ_JOIN') {
        const res = joinRoom(current, senderId, Date.now());
        if (!res.ok && res.error === 'KICKED' && res.until) {
          if (f4tSdk.inFree4Talk && playSourceRef.current === 'F4T') {
            f4tSdk.sendTo(senderId, { type: 'KICK_NOTICE', until: res.until }, 'TCP');
          } else if (playSourceRef.current === 'LOCAL') {
            localRoomBus.send(uid, senderId, { type: 'KICK_NOTICE', until: res.until });
          }
        }
        commitAuthoritativeRoom(res.room, 'LOBBY_SYNC');
        return;
      }

      if (msg.type === 'REQ_LEAVE') {
        commitAuthoritativeRoom(leaveRoom(current, senderId, Date.now()), 'STATE_SYNC');
        return;
      }

      if (msg.type === 'REQ_CALL') {
        const res = applyCallAction(
          current,
          senderId,
          msg.targetSeatIndex,
          msg.turnSeq,
          Date.now(),
          secretChitsRef.current,
          msg.roundNumber
        );
        if (res.outcome !== 'IGNORED') {
          commitAuthoritativeRoom(res.room, 'STATE_SYNC');
        }
        return;
      }

      if (msg.type === 'REQ_PASS_CHIT') {
        const res = applyChitPass(
          current,
          secretHandsRef.current,
          senderId,
          msg.cardIndex,
          msg.turnSeq,
          Date.now(),
          msg.roundNumber
        );
        if (res.outcome !== 'IGNORED') {
          secretHandsRef.current = res.secretHands;
          commitAuthoritativeRoom(res.room, 'STATE_SYNC');
          sendSecretHands(res.room, res.secretHands);
        }
        return;
      }

      if (msg.type === 'REQ_CLAIM_CHIT') {
        const res = applyChitClaim(
          current,
          secretHandsRef.current,
          senderId,
          Date.now(),
          msg.roundNumber
        );
        commitAuthoritativeRoom(res.room, 'STATE_SYNC');
        return;
      }

      if (msg.type === 'REQ_DESYNC') {
        const seat = current.seats.find((s) => s.userId === senderId);
        if (seat && seat.alive) {
          commitAuthoritativeRoom(
            eliminateSeat(current, seat.seatIndex, 'DESYNC', Date.now(), secretChitsRef.current),
            'STATE_SYNC'
          );
        }
      }
    },
    [commitAuthoritativeRoom, liveLobby?.roomId, sendSecretHands]
  );

  useEffect(() => {
    const syncSdk = () => {
      setInFree4Talk(f4tSdk.inFree4Talk);
      setHasParticipantList(f4tSdk.hasParticipantList);
      setDisplayMode(f4tSdk.displayMode);
      setF4tMeId(f4tSdk.me?.id ?? null);
      setF4tIsHost(f4tSdk.isHost());
      if (f4tSdk.inFree4Talk) {
        setPlaySource((prev) =>
          prev === 'SOLO' && screenRef.current === 'PLAYING' ? prev : 'F4T'
        );
      }
    };
    const unsub = f4tSdk.subscribe(syncSdk, handleIncomingMessage);
    syncSdk();
    return unsub;
  }, [handleIncomingMessage]);

  useEffect(() => {
    if (inFree4Talk && !f4tIsHost && f4tMeId) {
      const ownerId = f4tSdk.getOwnerId();
      if (ownerId && ownerId !== f4tMeId) {
        f4tSdk.sendTo(ownerId, { type: 'REQ_SYNC' }, 'TCP');
      }
    }
  }, [inFree4Talk, f4tIsHost, f4tMeId]);

  useEffect(() => {
    if (inFree4Talk) return;
    return localRoomBus.subscribe((env) => {
      if (env.fromId === myUserIdRef.current) return;
      if (env.toId !== '*' && env.toId !== myUserIdRef.current) return;
      handleIncomingMessage(env.fromId, env.payload);
    });
  }, [inFree4Talk, handleIncomingMessage]);

  useEffect(() => {
    if (playSource !== 'LOCAL' || !room || room.hostId !== myUserId) return;

    const hb = window.setInterval(() => {
      if (!roomRef.current) return;
      const bumped = { ...roomRef.current, updatedAt: Date.now() };
      roomRef.current = bumped;
      persistLocalRoom(projectPublicState(bumped));
      localRoomBus.send(myUserIdRef.current, '*', {
        type: 'LOBBY_SYNC',
        room: projectPublicState(bumped),
      });
    }, HEARTBEAT_INTERVAL_MS);

    const handleLeavePage = () => {
      if (roomRef.current?.hostId === myUserIdRef.current) {
        persistLocalRoom(null);
        localRoomBus.send(myUserIdRef.current, '*', {
          type: 'LOBBY_CLOSED',
          roomId: roomRef.current.roomId,
        });
      }
    };

    window.addEventListener('pagehide', handleLeavePage);
    window.addEventListener('beforeunload', handleLeavePage);
    return () => {
      window.clearInterval(hb);
      window.removeEventListener('pagehide', handleLeavePage);
      window.removeEventListener('beforeunload', handleLeavePage);
    };
  }, [playSource, room, myUserId]);

  // Authoritative turn timer expiry & smart Bot AI loop (Rhythm + Classic Chits)
  useEffect(() => {
    if (!room || room.screen !== 'PLAYING' || !isCurrentHost) return;

    const activeSeat = room.seats[room.activeSeatIndex];
    const checkTimer = window.setInterval(() => {
      const current = roomRef.current;
      if (!current || current.screen !== 'PLAYING') return;
      const expired = applyTimeoutIfExpired(
        current,
        Date.now(),
        secretChitsRef.current
      );
      if (expired.timedOut) {
        commitAuthoritativeRoom(expired.room, 'STATE_SYNC');
      }
    }, 80);

    let botTimer: number | null = null;
    if (activeSeat && activeSeat.alive && activeSeat.isBot) {
      const minDelay = room.config.mode === 'CLASSIC_CHIT'
        ? 850
        : Math.max(480, Math.round(room.turnDurationMs * 0.28));
      const maxDelay = room.config.mode === 'CLASSIC_CHIT'
        ? 1700
        : Math.max(minDelay + 220, Math.round(room.turnDurationMs * 0.76));
      const delay = minDelay + Math.random() * (maxDelay - minDelay);
      const expectedSeq = room.turnSeq;
      const botId = activeSeat.userId!;

      botTimer = window.setTimeout(() => {
        const current = roomRef.current;
        if (!current || current.screen !== 'PLAYING' || current.turnSeq !== expectedSeq) {
          return;
        }
        if (current.config.mode === 'CLASSIC_CHIT') {
          const hand = secretHandsRef.current[botId] ?? [];
          if (hasFourOfAKind(hand)) {
            const win = applyChitClaim(current, secretHandsRef.current, botId, Date.now(), current.roundNumber);
            commitAuthoritativeRoom(win.room, 'STATE_SYNC');
            return;
          }
          const cardIdx = pickBotChitIndexToPass(hand);
          const res = applyChitPass(
            current,
            secretHandsRef.current,
            botId,
            cardIdx,
            expectedSeq,
            Date.now(),
            current.roundNumber
          );
          if (res.outcome !== 'IGNORED') {
            secretHandsRef.current = res.secretHands;
            commitAuthoritativeRoom(res.room, 'STATE_SYNC');
            sendSecretHands(res.room, res.secretHands);
          }
        } else {
          const target = pickBotTargetSeat(current, activeSeat.seatIndex);
          if (target === null) return;
          const res = applyCallAction(
            current,
            botId,
            target,
            expectedSeq,
            Date.now(),
            secretChitsRef.current,
            current.roundNumber
          );
          if (res.outcome !== 'IGNORED') {
            commitAuthoritativeRoom(res.room, 'STATE_SYNC');
          }
        }
      }, delay);
    }

    return () => {
      window.clearInterval(checkTimer);
      if (botTimer !== null) window.clearTimeout(botTimer);
    };
  }, [room, isCurrentHost, commitAuthoritativeRoom, sendSecretHands]);

  const handleToggleMute = useCallback(() => {
    soundEngine.unlock();
    setMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      return next;
    });
  }, []);

  const handleStartSolo = useCallback(() => {
    soundEngine.unlock();
    const now = Date.now();
    const soloBase = fillLobbyWithBots(
      createInitialRoom(`solo-${now}`, myUserIdRef.current, now, {
        maxPlayers: 4,
        mode: selectedMode,
        tempo: selectedTempo,
      }),
      now
    );
    const { room: started, secretChits, secretHands } = startMatch(soloBase, now);
    secretChitsRef.current = secretChits;
    secretHandsRef.current = secretHands;
    setMyChit(secretChits[myUserIdRef.current] ?? null);
    setMyHand(secretHands[myUserIdRef.current] ? [...secretHands[myUserIdRef.current]] : []);
    setPlaySource('SOLO');
    roomRef.current = started;
    setRoom(started);
    setScreen('PLAYING');
    soundEngine.playBeat(true);
  }, [selectedMode, selectedTempo]);

  const handleCreateRoom = useCallback(() => {
    soundEngine.unlock();
    const now = Date.now();
    const source: PlaySource = inFree4Talk ? 'F4T' : 'LOCAL';
    setPlaySource(source);
    playSourceRef.current = source;

    const fresh = createInitialRoom(`room-${now.toString(36)}`, myUserIdRef.current, now, {
      maxPlayers: 4,
      mode: selectedMode,
      tempo: selectedTempo,
    });
    roomRef.current = fresh;
    setRoom(fresh);
    setLiveLobby(fresh);
    setMyChit(null);
    setMyHand([]);
    setScreen('LOBBY');
    broadcastRoomState(fresh, 'LOBBY_SYNC');
  }, [inFree4Talk, selectedMode, selectedTempo, broadcastRoomState]);

  const handleJoinRoom = useCallback(() => {
    soundEngine.unlock();
    const target = liveLobby;
    if (!target) return;
    const source: PlaySource = inFree4Talk ? 'F4T' : 'LOCAL';
    setPlaySource(source);
    playSourceRef.current = source;

    if (source === 'F4T') {
      f4tSdk.sendTo(target.hostId, { type: 'REQ_JOIN' }, 'TCP');
    } else {
      localRoomBus.send(myUserIdRef.current, target.hostId, { type: 'REQ_JOIN' });
    }
  }, [inFree4Talk, liveLobby]);

  const handleUpdateConfig = useCallback(
    (patch: { maxPlayers?: number; mode?: GameMode; tempo?: TempoKey }) => {
      if (!roomRef.current || !isCurrentHost) return;
      if (patch.mode) setSelectedMode(patch.mode);
      if (patch.tempo) setSelectedTempo(patch.tempo);
      commitAuthoritativeRoom(updateLobbyConfig(roomRef.current, patch, Date.now()), 'LOBBY_SYNC');
    },
    [isCurrentHost, commitAuthoritativeRoom]
  );

  const handleFillBots = useCallback(() => {
    if (!roomRef.current || !isCurrentHost) return;
    commitAuthoritativeRoom(fillLobbyWithBots(roomRef.current, Date.now()), 'LOBBY_SYNC');
  }, [isCurrentHost, commitAuthoritativeRoom]);

  const handleClearBots = useCallback(() => {
    if (!roomRef.current || !isCurrentHost) return;
    commitAuthoritativeRoom(clearBots(roomRef.current, Date.now()), 'LOBBY_SYNC');
  }, [isCurrentHost, commitAuthoritativeRoom]);

  const handleStartGame = useCallback(() => {
    if (!roomRef.current || !isCurrentHost) return;
    soundEngine.unlock();
    const { room: started, secretChits, secretHands } = startMatch(roomRef.current, Date.now());
    secretChitsRef.current = secretChits;
    secretHandsRef.current = secretHands;
    commitAuthoritativeRoom(started, 'STATE_SYNC');
    sendSecretChits(started, secretChits);
    sendSecretHands(started, secretHands);
    soundEngine.playBeat(true);
  }, [isCurrentHost, commitAuthoritativeRoom, sendSecretChits, sendSecretHands]);

  const handleCallSeat = useCallback(
    (seatIndex: number) => {
      const current = roomRef.current;
      if (!current || current.screen !== 'PLAYING' || current.config.mode === 'CLASSIC_CHIT') return;
      soundEngine.unlock();

      if (isCurrentHost || playSourceRef.current === 'SOLO') {
        const res = applyCallAction(
          current,
          myUserIdRef.current,
          seatIndex,
          current.turnSeq,
          Date.now(),
          secretChitsRef.current,
          current.roundNumber
        );
        if (res.outcome !== 'IGNORED') {
          commitAuthoritativeRoom(res.room, 'STATE_SYNC');
        }
      } else {
        const payload: NetMessage = {
          type: 'REQ_CALL',
          targetSeatIndex: seatIndex,
          turnSeq: current.turnSeq,
          roundNumber: current.roundNumber,
        };
        if (playSourceRef.current === 'F4T') {
          f4tSdk.sendTo(current.hostId, payload, 'UDP');
        } else {
          localRoomBus.send(myUserIdRef.current, current.hostId, payload);
        }
      }
    },
    [isCurrentHost, commitAuthoritativeRoom]
  );

  const handlePassChit = useCallback(
    (cardIndex: number) => {
      const current = roomRef.current;
      if (!current || current.screen !== 'PLAYING' || current.config.mode !== 'CLASSIC_CHIT') return;
      soundEngine.unlock();

      if (isCurrentHost || playSourceRef.current === 'SOLO') {
        const res = applyChitPass(
          current,
          secretHandsRef.current,
          myUserIdRef.current,
          cardIndex,
          current.turnSeq,
          Date.now(),
          current.roundNumber
        );
        if (res.outcome !== 'IGNORED') {
          secretHandsRef.current = res.secretHands;
          commitAuthoritativeRoom(res.room, 'STATE_SYNC');
          sendSecretHands(res.room, res.secretHands);
          soundEngine.playChitFlip();
        }
      } else {
        const payload: NetMessage = {
          type: 'REQ_PASS_CHIT',
          cardIndex,
          turnSeq: current.turnSeq,
          roundNumber: current.roundNumber,
        };
        if (playSourceRef.current === 'F4T') {
          f4tSdk.sendTo(current.hostId, payload, 'TCP');
        } else {
          localRoomBus.send(myUserIdRef.current, current.hostId, payload);
        }
      }
    },
    [isCurrentHost, commitAuthoritativeRoom, sendSecretHands]
  );

  const handleClaimChit = useCallback(() => {
    const current = roomRef.current;
    if (!current || current.screen !== 'PLAYING' || current.config.mode !== 'CLASSIC_CHIT') return;
    soundEngine.unlock();

    if (isCurrentHost || playSourceRef.current === 'SOLO') {
      const res = applyChitClaim(
        current,
        secretHandsRef.current,
        myUserIdRef.current,
        Date.now(),
        current.roundNumber
      );
      commitAuthoritativeRoom(res.room, 'STATE_SYNC');
    } else {
      const payload: NetMessage = {
        type: 'REQ_CLAIM_CHIT',
        roundNumber: current.roundNumber,
      };
      if (playSourceRef.current === 'F4T') {
        f4tSdk.sendTo(current.hostId, payload, 'TCP');
      } else {
        localRoomBus.send(myUserIdRef.current, current.hostId, payload);
      }
    }
  }, [isCurrentHost, commitAuthoritativeRoom]);

  const handleKick = useCallback(
    (targetUserId: string) => {
      const current = roomRef.current;
      if (!current || !isCurrentHost) return;
      const { room: next, until } = kickParticipant(current, targetUserId, Date.now());
      commitAuthoritativeRoom(next, next.screen === 'LOBBY' ? 'LOBBY_SYNC' : 'STATE_SYNC');
      if (playSourceRef.current === 'F4T') {
        f4tSdk.sendTo(targetUserId, { type: 'KICK_NOTICE', until }, 'TCP');
      } else if (playSourceRef.current === 'LOCAL') {
        localRoomBus.send(myUserIdRef.current, targetUserId, { type: 'KICK_NOTICE', until });
      }
    },
    [isCurrentHost, commitAuthoritativeRoom]
  );

  const handlePenaltySeat = useCallback(
    (seatIndex: number) => {
      const current = roomRef.current;
      if (!current || !isCurrentHost) return;
      commitAuthoritativeRoom(
        eliminateSeat(current, seatIndex, 'PENALTY', Date.now(), secretChitsRef.current),
        'STATE_SYNC'
      );
    },
    [isCurrentHost, commitAuthoritativeRoom]
  );

  const handleNextPrompt = useCallback(() => {
    const current = roomRef.current;
    if (!current || !isCurrentHost) return;
    commitAuthoritativeRoom(triggerNextPrompt(current, Date.now()), 'STATE_SYNC');
  }, [isCurrentHost, commitAuthoritativeRoom]);

  const handleRevealAllChits = useCallback(() => {
    const current = roomRef.current;
    if (!current || !isCurrentHost) return;
    commitAuthoritativeRoom(
      revealAllChits(current, secretChitsRef.current, Date.now()),
      'STATE_SYNC'
    );
  }, [isCurrentHost, commitAuthoritativeRoom]);

  const handleReturnLobby = useCallback(() => {
    const current = roomRef.current;
    if (!current) return;
    setMyChit(null);
    setMyHand([]);
    secretChitsRef.current = {};
    secretHandsRef.current = {};
    commitAuthoritativeRoom(returnToLobby(current, Date.now()), 'LOBBY_SYNC');
  }, [commitAuthoritativeRoom]);

  const handleLeave = useCallback(() => {
    const current = roomRef.current;
    if (current) {
      if (isCurrentHost && playSourceRef.current !== 'SOLO') {
        if (playSourceRef.current === 'F4T') {
          f4tSdk.broadcast({ type: 'LOBBY_CLOSED', roomId: current.roomId }, 'TCP');
        } else if (playSourceRef.current === 'LOCAL') {
          persistLocalRoom(null);
          localRoomBus.send(myUserIdRef.current, '*', {
            type: 'LOBBY_CLOSED',
            roomId: current.roomId,
          });
        }
        setLiveLobby(null);
      } else if (!isCurrentHost) {
        if (playSourceRef.current === 'F4T') {
          f4tSdk.sendTo(current.hostId, { type: 'REQ_LEAVE' }, 'TCP');
        } else if (playSourceRef.current === 'LOCAL') {
          localRoomBus.send(myUserIdRef.current, current.hostId, { type: 'REQ_LEAVE' });
        }
      }
    }
    roomRef.current = null;
    setRoom(null);
    setMyChit(null);
    setMyHand([]);
    secretChitsRef.current = {};
    secretHandsRef.current = {};
    setScreen('TITLE');
  }, [isCurrentHost]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1' && !inFree4Talk) {
      handleStartSolo();
    }
  }, [inFree4Talk, handleStartSolo]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key.toLowerCase();

      if (key === 'escape' && showRules) {
        setShowRules(false);
        return;
      }
      if (key === 'm') {
        handleToggleMute();
        return;
      }
      if (screenRef.current === 'TITLE' && !showRules && (key === 'enter' || key === ' ')) {
        const active = document.activeElement;
        const isOnControl = active && active !== document.body && active !== document.documentElement;
        if (!inFree4Talk && !isOnControl) {
          e.preventDefault();
          handleStartSolo();
        }
        return;
      }
      if (screenRef.current === 'PLAYING' && !showRules && /^[1-6]$/.test(key)) {
        const idx = Number(key) - 1;
        if (roomRef.current?.config.mode === 'CLASSIC_CHIT') {
          if (idx < 4) handlePassChit(idx);
        } else {
          handleCallSeat(idx);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inFree4Talk, showRules, handleStartSolo, handleCallSeat, handlePassChit, handleToggleMute]);

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden text-[#F7F3E9]">
      {room && screen !== 'TITLE' && displayMode !== 'MINIMIZED' && (
        <EventBanner banner={room.banner} inFree4Talk={inFree4Talk} />
      )}

      {screen === 'TITLE' && (
        <TitleScreen
          inFree4Talk={inFree4Talk}
          isHost={f4tIsHost}
          hasParticipantList={hasParticipantList}
          myUserId={myUserId}
          liveLobby={liveLobby}
          muted={muted}
          nowMs={nowMs}
          selectedMode={selectedMode}
          selectedTempo={selectedTempo}
          onChangeMode={setSelectedMode}
          onChangeTempo={setSelectedTempo}
          onToggleMute={handleToggleMute}
          onOpenRules={() => setShowRules(true)}
          onCreateRoom={handleCreateRoom}
          onJoinRoom={handleJoinRoom}
          onStartSolo={handleStartSolo}
        />
      )}

      {screen === 'LOBBY' && room && (
        <LobbyScreen
          room={room}
          inFree4Talk={inFree4Talk}
          isHost={isCurrentHost}
          myUserId={myUserId}
          muted={muted}
          onToggleMute={handleToggleMute}
          onOpenRules={() => setShowRules(true)}
          onUpdateConfig={handleUpdateConfig}
          onFillBots={handleFillBots}
          onClearBots={handleClearBots}
          onKick={handleKick}
          onStartGame={handleStartGame}
          onLeave={handleLeave}
        />
      )}

      {(screen === 'PLAYING' || screen === 'RESULTS') && room && (
        <GameTable
          room={room}
          inFree4Talk={inFree4Talk}
          isMinimized={displayMode === 'MINIMIZED'}
          isHost={isCurrentHost}
          myUserId={myUserId}
          myChit={myChit}
          myHand={myHand}
          contentLang={contentLang}
          muted={muted}
          onToggleContentLang={handleToggleContentLang}
          onToggleMute={handleToggleMute}
          onOpenRules={() => setShowRules(true)}
          onCallSeat={handleCallSeat}
          onPassChit={handlePassChit}
          onClaimChit={handleClaimChit}
          onKick={handleKick}
          onPenaltySeat={handlePenaltySeat}
          onNextPrompt={handleNextPrompt}
          onRevealAllChits={handleRevealAllChits}
          onReturnLobby={handleReturnLobby}
          onExitTitle={handleLeave}
        />
      )}

      {screen === 'RESULTS' && room && displayMode !== 'MINIMIZED' && (
        <ResultsModal
          room={room}
          inFree4Talk={inFree4Talk}
          isHost={isCurrentHost}
          contentLang={contentLang}
          onPlayAgain={handleStartGame}
          onReturnLobby={handleReturnLobby}
          onExitTitle={handleLeave}
        />
      )}

      {showRules && (
        <RulesModal
          initialLang={contentLang}
          onChangeLang={handleSetContentLang}
          onClose={() => setShowRules(false)}
        />
      )}
    </div>
  );
}
