import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Eye,
  EyeOff,
  LogOut,
  RefreshCw,
  Sparkles,
  UserMinus,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  FOLK_NAMES,
  FOLK_NAMES_BN,
  formatEliminationReason,
  getLocalizedChit,
  getLocalizedPrompt,
  getSeatAccent,
  hasFourOfAKind,
} from '../game/rules';
import { soundEngine } from '../game/sound';
import type { ChitCard, RoomState } from '../game/types';
import { F4TAvatar, F4TName } from './F4TIdentity';

interface GameTableProps {
  room: RoomState;
  inFree4Talk: boolean;
  isMinimized: boolean;
  isHost: boolean;
  myUserId: string;
  myChit: ChitCard | null;
  myHand: string[];
  contentLang: 'bn' | 'en';
  muted: boolean;
  onToggleContentLang: () => void;
  onToggleMute: () => void;
  onOpenRules: () => void;
  onCallSeat: (seatIndex: number) => void;
  onPassChit: (cardIndex: number) => void;
  onClaimChit: () => void;
  onKick: (userId: string) => void;
  onPenaltySeat: (seatIndex: number) => void;
  onNextPrompt: () => void;
  onRevealAllChits: () => void;
  onReturnLobby: () => void;
  onExitTitle: () => void;
}

function getChitAccentByName(name: string): string {
  const idx = FOLK_NAMES.indexOf(name);
  return idx >= 0 ? getSeatAccent(idx) : '#F2B929';
}

function getChitBnByName(name: string): string {
  const idx = FOLK_NAMES.indexOf(name);
  return idx >= 0 ? FOLK_NAMES_BN[idx] : name;
}

export function GameTable({
  room,
  inFree4Talk,
  isMinimized,
  isHost,
  myUserId,
  myChit,
  myHand,
  contentLang,
  muted,
  onToggleContentLang,
  onToggleMute,
  onOpenRules,
  onCallSeat,
  onPassChit,
  onClaimChit,
  onKick,
  onPenaltySeat,
  onNextPrompt,
  onRevealAllChits,
  onReturnLobby,
  onExitTitle,
}: GameTableProps) {
  const [chitOpen, setChitOpen] = useState(false);
  const [beatPulseKey, setBeatPulseKey] = useState(0);

  const ringCircleRef = useRef<SVGCircleElement | null>(null);
  const barFillRef = useRef<HTMLDivElement | null>(null);
  const timerLabelRef = useRef<HTMLSpanElement | null>(null);
  const lastBeatIndexRef = useRef(-1);
  const lastUrgentTickRef = useRef(-1);

  const activeSeat = room.seats[room.activeSeatIndex];
  const mySeat = room.seats.find((s) => s.userId === myUserId);
  const isMyTurn = Boolean(
    room.screen === 'PLAYING' &&
      mySeat &&
      mySeat.alive &&
      room.activeSeatIndex === mySeat.seatIndex
  );
  const aliveCount = room.seats.filter((s) => s.userId !== null && s.alive).length;
  const activeSeats = room.seats.filter((s) => s.userId !== null);
  const isClassicChit = room.config.mode === 'CLASSIC_CHIT';
  const canClaimWin = isClassicChit && hasFourOfAKind(myHand);

  // Best matching count for quick visual feedback in Classic Chits mode
  const maxMatchCount = (() => {
    const counts: Record<string, number> = {};
    let best = 0;
    for (const c of myHand) {
      counts[c] = (counts[c] ?? 0) + 1;
      if (counts[c] > best) best = counts[c];
    }
    return best;
  })();

  // Smooth 60Hz countdown animation via direct DOM refs
  useEffect(() => {
    lastBeatIndexRef.current = -1;
    lastUrgentTickRef.current = -1;
    if (room.screen !== 'PLAYING') return;

    const circumference = 2 * Math.PI * 52;
    let rafId = 0;

    const tick = () => {
      const elapsed = Date.now() - room.turnStartedAt;
      const remaining = Math.max(0, room.turnDurationMs - elapsed);
      const frac = Math.max(0, Math.min(1, remaining / Math.max(1, room.turnDurationMs)));

      if (ringCircleRef.current) {
        ringCircleRef.current.style.strokeDashoffset = String(circumference * (1 - frac));
        ringCircleRef.current.style.stroke =
          frac < 0.3 ? '#EF635D' : frac < 0.58 ? '#F2B929' : '#3AD28A';
      }
      if (barFillRef.current) {
        barFillRef.current.style.transform = `scaleX(${frac})`;
        barFillRef.current.style.backgroundColor =
          frac < 0.3 ? '#EF635D' : frac < 0.58 ? '#F2B929' : '#3AD28A';
      }
      if (timerLabelRef.current) {
        timerLabelRef.current.textContent = `${(remaining / 1000).toFixed(1)}s`;
      }

      const beatInterval = Math.max(500, room.turnDurationMs / 4);
      const beatIdx = Math.floor(elapsed / beatInterval);
      if (beatIdx !== lastBeatIndexRef.current && beatIdx >= 0 && beatIdx < 4) {
        lastBeatIndexRef.current = beatIdx;
        if (!isClassicChit || beatIdx === 0) soundEngine.playBeat(beatIdx === 0);
        setBeatPulseKey((k) => k + 1);
      }

      if (remaining > 0 && remaining <= 700) {
        const urgentStep = Math.floor(remaining / 240);
        if (urgentStep !== lastUrgentTickRef.current) {
          lastUrgentTickRef.current = urgentStep;
          soundEngine.playUrgentTick();
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [room.screen, room.turnSeq, room.turnStartedAt, room.turnDurationMs, isClassicChit]);

  // Compact Free4Talk MINIMIZED strip
  if (isMinimized) {
    return (
      <div className="safe-shell flex h-full w-full items-center justify-between gap-2 bg-[#0b2822] px-3 py-2">
        <div className="font-f4t inline-flex min-w-0 items-center gap-1.5 text-xs font-bold leading-[18px] text-[#F7F3E9]">
          <span className="inline-flex h-[18px] items-center text-[#F2B929]">Turn:</span>
          <F4TName
            userId={activeSeat?.userId ?? null}
            fallback={activeSeat?.folkName ?? '—'}
            inFree4Talk={inFree4Talk}
            widthClass="w-[74px]"
            heightPx={18}
            fontSize={12}
            fontWeight={700}
            color="#F7F3E9"
          />
        </div>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#08201b]">
          <div
            ref={barFillRef}
            className="h-full origin-left bg-[#3AD28A]"
            style={{ transform: 'scaleX(1)' }}
          />
        </div>
        <span
          ref={timerLabelRef}
          className="tabular-nums w-10 text-right text-xs font-extrabold text-[#F2B929]"
        >
          {(room.turnDurationMs / 1000).toFixed(1)}s
        </span>
      </div>
    );
  }

  const modeLabel =
    room.config.mode === 'CLASSIC_CHIT'
      ? 'Classic Chits'
      : room.config.mode === 'CHIT'
        ? 'Mystery Chits'
        : 'Rhythm';

  return (
    <div className="safe-shell landscape-compact-shell relative flex h-full w-full flex-col items-center overflow-hidden">
      <div className="flex h-full w-full max-w-[980px] flex-col justify-between gap-2">
        {/* Compact world-matched game header */}
        <header className="landscape-header flex items-center justify-between gap-2 rounded-xl border border-[#245e51] bg-[#0e322a] px-2.5 py-1.5 sm:px-3">
          <div className="flex min-w-0 items-center gap-1.5 text-xs font-bold text-[#F7F3E9] sm:gap-2">
            <span className="truncate text-[#F2B929]">
              <span className="hidden sm:inline">{modeLabel}</span>
              <span className="sm:hidden">
                {room.config.mode === 'CLASSIC_CHIT'
                  ? 'Chits'
                  : room.config.mode === 'CHIT'
                    ? 'Mystery'
                    : 'Rhythm'}
              </span>
            </span>
            <span aria-hidden="true" className="text-[#4a7c70]">·</span>
            <span className="tabular-nums whitespace-nowrap text-[#b7cdc5]">
              Rd {room.roundNumber}
            </span>
            <span aria-hidden="true" className="text-[#4a7c70]">·</span>
            <span className="tabular-nums whitespace-nowrap text-[#3AD28A]">
              {isClassicChit ? `Pass ${room.rallyCount}` : `Rally ${room.rallyCount}`}
            </span>
            <span aria-hidden="true" className="hidden text-[#4a7c70] sm:inline">·</span>
            <span className="tabular-nums hidden whitespace-nowrap text-[#b7cdc5] sm:inline">
              {aliveCount} alive
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenRules}
              aria-label="Open game rules"
              className="flex h-9 items-center gap-1 whitespace-nowrap rounded-lg border border-[#F2B929]/70 bg-[#1a3c2f] px-2 text-xs font-extrabold text-[#F2B929] hover:bg-[#245240]"
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Rules!</span>
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Unmute beat audio' : 'Mute beat audio'}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#245e51] bg-[#08201b] text-[#F7F3E9] hover:bg-[#17483d]"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={isHost ? onReturnLobby : onExitTitle}
              aria-label={isHost ? 'Return to lobby' : 'Exit to title'}
              className="flex h-9 items-center gap-1 whitespace-nowrap rounded-lg border border-[#245e51] bg-[#08201b] px-2 text-xs font-bold text-[#F7F3E9] hover:bg-[#17483d] sm:px-2.5"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{isHost ? 'Lobby' : 'Exit'}</span>
            </button>
          </div>
        </header>

        {/* Main Rhythm Courtyard Arena */}
        <main className="landscape-tight-gap landscape-arena-flex relative flex min-h-0 flex-1 flex-col items-center justify-center gap-2.5 overflow-hidden sm:gap-3">
          {/* Alpana radial floor pattern */}
          <svg
            viewBox="0 0 600 400"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
            aria-hidden="true"
            preserveAspectRatio="xMidYMid meet"
          >
            <circle cx="300" cy="200" r="175" fill="none" stroke="#F2B929" strokeWidth="1" strokeDasharray="6 8" />
            <circle cx="300" cy="200" r="128" fill="none" stroke="#3AD28A" strokeWidth="1" strokeOpacity="0.6" />
          </svg>

          {/* Active Hub */}
          <div className="landscape-hub-col relative z-10 flex w-full flex-col items-center gap-1.5 sm:gap-2">
            <div className="landscape-center-hub relative flex h-[108px] w-[108px] items-center justify-center sm:h-[126px] sm:w-[126px]">
              <div
                key={beatPulseKey}
                className="animate-beat-ring pointer-events-none absolute inset-0 rounded-full border-2"
                style={{ borderColor: isMyTurn ? '#F2B929' : '#3AD28A' }}
              />
              <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
                <circle cx="60" cy="60" r="52" fill="#0a2721" stroke="#1d4f43" strokeWidth="8" />
                <circle
                  ref={ringCircleRef}
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke="#3AD28A"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={String(2 * Math.PI * 52)}
                  strokeDashoffset="0"
                />
              </svg>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#b7cdc5]">
                  {isMyTurn ? 'Your Turn' : 'Active'}
                </span>
                <span
                  className="max-w-[78px] truncate text-sm font-extrabold leading-tight sm:text-base"
                  style={{ color: isMyTurn ? '#F2B929' : '#F7F3E9' }}
                >
                  {activeSeat?.folkName ?? '—'}
                </span>
                {activeSeat && (
                  <span className="text-[11px] font-bold text-[#b7cdc5]">
                    {activeSeat.folkBn}
                  </span>
                )}
                <span
                  ref={timerLabelRef}
                  className="tabular-nums text-xs font-extrabold text-[#F7F3E9] sm:text-sm"
                >
                  {(room.turnDurationMs / 1000).toFixed(1)}s
                </span>
              </div>
            </div>

            <div className="h-2.5 w-full max-w-[340px] overflow-hidden rounded-full border border-[#245e51] bg-[#08201b]">
              <div
                ref={barFillRef}
                className="h-full origin-left bg-[#3AD28A]"
                style={{ transform: 'scaleX(1)' }}
              />
            </div>

            <div className="font-f4t landscape-hub-text mb-1 inline-flex items-center justify-center gap-1.5 text-center text-[12px] font-bold leading-[17px] sm:text-[13px]">
              {isClassicChit ? (
                <span style={{ color: isMyTurn ? '#F2B929' : '#b7cdc5' }}>
                  {isMyTurn ? (
                    <>
                      <span className="landscape-hide">
                        {contentLang === 'bn'
                          ? '১টি অপ্রয়োজনীয় চিরকুট ট্যাপ করে ঘড়ির কাঁটার দিকে পাস করো!'
                          : 'Tap 1 unwanted chit below to pass clockwise!'}
                      </span>
                      <span className="hidden [@media(max-height:520px)]:inline">
                        {contentLang === 'bn' ? '১টি চিরকুট পাস →' : 'Tap 1 chit to pass →'}
                      </span>
                    </>
                  ) : contentLang === 'bn' ? (
                    `${activeSeat?.folkBn ?? activeSeat?.folkName ?? 'প্লেয়ার'}-এর পালা...`
                  ) : (
                    `Waiting for ${activeSeat?.folkName ?? 'player'}...`
                  )}
                </span>
              ) : isMyTurn ? (
                <span className="text-[#F2B929]">
                  {contentLang === 'bn'
                    ? 'তালে অন্য সিটে ট্যাপ করে কল পাস করো!'
                    : 'Tap another seat now to pass the beat!'}
                </span>
              ) : (
                <>
                  <F4TName
                    userId={activeSeat?.userId ?? null}
                    fallback={activeSeat?.folkName ?? 'Player'}
                    inFree4Talk={inFree4Talk}
                    isBot={activeSeat?.isBot}
                    widthClass="w-[74px]"
                    heightPx={18}
                    fontSize={13}
                    fontWeight={700}
                    color="#F7F3E9"
                    align="right"
                  />
                  <span className="inline-flex h-[18px] items-center leading-[18px] text-[#b7cdc5]">
                    {contentLang === 'bn' ? 'কল দিচ্ছে...' : 'is calling...'}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Seat Cards Grid */}
          <section
            aria-label="Player seats"
            className={`relative z-10 grid w-full gap-2 sm:gap-2.5 ${
              activeSeats.length <= 4
                ? 'max-w-[700px] grid-cols-2'
                : 'max-w-[900px] grid-cols-2 sm:grid-cols-3'
            }`}
          >
            {room.seats.map((seat) => {
              if (!seat.userId) return null;
              const accent = getSeatAccent(seat.seatIndex);
              const isActive = seat.alive && room.activeSeatIndex === seat.seatIndex;
              const isMe = seat.userId === myUserId;
              const isValidTarget = !isClassicChit && isMyTurn && seat.alive && !isMe;
              const wasLastTarget =
                room.lastCall &&
                room.lastCall.toSeat === seat.seatIndex &&
                Date.now() - room.lastCall.at < 900;

              return (
                <div
                  key={seat.seatIndex}
                  className="relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border-2 transition-transform duration-150"
                  style={{
                    backgroundColor: !seat.alive
                      ? '#17211f'
                      : isActive
                        ? '#194d3f'
                        : '#10382e',
                    borderColor: !seat.alive
                      ? '#3f2e30'
                      : isActive
                        ? '#F2B929'
                        : isValidTarget
                          ? accent
                          : '#245e51',
                    boxShadow: isActive ? '0 0 0 2px rgba(242, 185, 41, 0.35)' : undefined,
                    opacity: !seat.alive ? 0.62 : 1,
                  }}
                >
                  <button
                    type="button"
                    disabled={isClassicChit}
                    onClick={() => onCallSeat(seat.seatIndex)}
                    aria-label={`${seat.folkName}, seat ${seat.seatIndex + 1}${
                      !seat.alive
                        ? ', eliminated'
                        : isActive
                          ? ', active caller'
                          : isValidTarget
                            ? ', tap to call'
                            : ''
                    }`}
                    className={`landscape-seat-card flex min-h-[60px] w-full min-w-0 flex-1 items-center gap-2 px-2 py-1.5 text-left sm:min-h-[76px] sm:gap-3 sm:px-3.5 sm:py-2 ${
                      isValidTarget ? 'hover:bg-[#164a3d]' : ''
                    } ${isClassicChit ? 'cursor-default' : ''}`}
                  >
                    <div className="relative shrink-0">
                      <F4TAvatar
                        userId={seat.userId}
                        folkName={seat.folkName}
                        accent={accent}
                        isBot={seat.isBot}
                        inFree4Talk={inFree4Talk}
                        sizeClass="landscape-avatar h-9 w-9 sm:h-11 sm:w-11"
                      />
                      <span
                        className="tabular-nums absolute -left-1 -top-1 flex h-4.5 w-4.5 items-center justify-center rounded-full border border-[#08201b] text-[10px] font-extrabold text-[#17191c] sm:h-5 sm:w-5"
                        style={{ backgroundColor: seat.alive ? accent : '#566864' }}
                      >
                        {seat.seatIndex + 1}
                      </span>
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex min-w-0 items-center justify-between gap-1">
                        <span
                          className={`truncate text-xs font-extrabold leading-tight sm:text-base ${
                            !seat.alive ? 'line-through text-[#99b0a9]' : 'text-[#F7F3E9]'
                          }`}
                        >
                          {seat.folkName}{' '}
                          <span className="text-[11px] font-semibold opacity-80 sm:text-xs">
                            {seat.folkBn}
                          </span>
                        </span>
                        {seat.alive && isValidTarget && (
                          <span
                            className="shrink-0 text-[10px] font-extrabold uppercase tracking-wide"
                            style={{ color: accent }}
                          >
                            Call
                          </span>
                        )}
                        {isActive && (
                          <span className="shrink-0 text-[10px] font-extrabold uppercase tracking-wide text-[#F2B929]">
                            Turn
                          </span>
                        )}
                      </div>

                      <div className="mt-0.5 flex min-w-0 items-center gap-1">
                        <F4TName
                          userId={seat.userId}
                          fallback={seat.isBot ? 'Bot' : isMe ? 'You' : 'Player'}
                          inFree4Talk={inFree4Talk}
                          isBot={seat.isBot}
                          widthClass="w-[68px]"
                          heightPx={16}
                          fontSize={11}
                          fontWeight={600}
                          color={seat.alive ? '#b7cdc5' : '#859892'}
                        />
                        {!seat.alive && (
                          <span className="truncate text-[10px] font-bold text-[#EF635D]">
                            OUT · {formatEliminationReason(seat.eliminatedReason)}
                          </span>
                        )}
                      </div>

                      {seat.alive && room.chitsRevealed && seat.revealedChit && (
                        <span
                          className="mt-0.5 truncate text-[11px] font-bold"
                          style={{ color: seat.revealedChit.accent }}
                        >
                          {contentLang === 'bn' ? 'চিরকুট: ' : 'Chit: '}
                          {getLocalizedChit(seat.revealedChit, contentLang).title}
                        </span>
                      )}
                    </div>
                  </button>

                  {isHost &&
                    seat.alive &&
                    (room.config.mode === 'CHIT' || seat.userId !== myUserId) && (
                      <div className="landscape-seat-actions flex items-center justify-end gap-1.5 border-t border-[#1e5246] bg-[#0b2a23] px-2 py-1">
                        {room.config.mode === 'CHIT' && (
                          <button
                            type="button"
                            onClick={() => onPenaltySeat(seat.seatIndex)}
                            aria-label={`Assign penalty to ${seat.folkName}`}
                            className="flex h-6 items-center gap-1 whitespace-nowrap rounded-md border border-[#6e4c1d] bg-[#36260f] px-2 text-[10px] font-bold text-[#F2B929] hover:bg-[#4f3716]"
                          >
                            <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                            <span>Penalty</span>
                          </button>
                        )}
                        {seat.userId !== myUserId && (
                          <button
                            type="button"
                            onClick={() => onKick(seat.userId!)}
                            aria-label={`Kick ${seat.folkName}`}
                            className="flex h-6 items-center gap-1 whitespace-nowrap rounded-md border border-[#5c2c2e] bg-[#361b1d] px-2 text-[10px] font-bold text-[#ff9b96] hover:bg-[#4e2427]"
                          >
                            <UserMinus className="h-3 w-3" aria-hidden="true" />
                            <span>Kick</span>
                          </button>
                        )}
                      </div>
                    )}

                  {wasLastTarget && (
                    <div
                      className="animate-pass-flash pointer-events-none absolute inset-0 rounded-2xl border-2 border-[#3AD28A]"
                      aria-hidden="true"
                    />
                  )}
                </div>
              );
            })}
          </section>
        </main>

        {/* Mode-specific bottom dock */}
        {isClassicChit ? (
          mySeat && !mySeat.alive ? (
            <section className="relative z-10 flex items-center justify-between gap-2 rounded-xl border border-[#3f2e30] bg-[#17211f] px-3 py-2 text-xs">
              <div className="flex min-w-0 items-center gap-2">
                <span className="shrink-0 rounded bg-[#3c1f21] px-1.5 py-0.5 text-[10px] font-extrabold text-[#EF635D]">
                  OUT · {formatEliminationReason(mySeat.eliminatedReason)}
                </span>
                <span className="truncate text-[#b7cdc5]">
                  {contentLang === 'bn'
                    ? 'বাকিদের খেলা দেখছো...'
                    : 'Watching remaining players...'}
                </span>
              </div>
              <button
                type="button"
                onClick={onToggleContentLang}
                aria-label="Toggle Bangla or English hints"
                className="flex h-7 shrink-0 items-center whitespace-nowrap rounded-md border border-[#245e51] bg-[#08201b] px-2 text-[10px] font-extrabold text-[#F2B929] hover:bg-[#17483d]"
              >
                {contentLang === 'bn' ? 'বাং / EN' : 'EN / বাং'}
              </button>
            </section>
          ) : (
            <section
              className={`landscape-chit-dock relative z-10 flex flex-col gap-1.5 rounded-xl border-2 bg-[#0d2f27] p-2 transition-colors sm:gap-2 sm:p-2.5 ${
                canClaimWin && mySeat?.alive
                  ? 'border-[#3AD28A] shadow-[0_0_0_2px_rgba(58,210,138,0.3)]'
                  : 'border-[#F2B929]/50'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-bold text-[#F7F3E9]">
                  <span className="whitespace-nowrap">
                    {contentLang === 'bn' ? 'হাতের ৪টি চিরকুট' : 'Your Hand (4 Chits)'}
                  </span>
                  <span className="whitespace-nowrap text-[11px] font-semibold text-[#3AD28A]">
                    {contentLang === 'bn' ? `${maxMatchCount}/4 মিল` : `${maxMatchCount}/4 match`}
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onToggleContentLang}
                    aria-label="Toggle Bangla or English hints"
                    className="landscape-claim-btn flex min-h-[34px] items-center whitespace-nowrap rounded-lg border border-[#245e51] bg-[#08201b] px-2 text-[11px] font-extrabold text-[#F2B929] hover:bg-[#17483d] sm:min-h-[36px]"
                  >
                    {contentLang === 'bn' ? 'বাং / EN' : 'EN / বাং'}
                  </button>
                  {mySeat?.alive && (
                    <button
                      type="button"
                      onClick={onClaimChit}
                      className={`landscape-claim-btn flex min-h-[34px] shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2.5 text-xs font-extrabold transition-opacity sm:min-h-[36px] sm:gap-1.5 sm:px-3 ${
                        canClaimWin
                          ? 'bg-[#F2B929] text-[#17191c] shadow-md'
                          : 'border border-[#245e51] bg-[#08201b] text-[#b7cdc5] hover:text-[#F7F3E9]'
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      {canClaimWin
                        ? contentLang === 'bn'
                          ? 'জিতেছি!'
                          : 'Claim Win!'
                        : 'Claim 4/4'}
                    </button>
                  )}
                </div>
              </div>

              {myHand.length > 0 ? (
                (() => {
                  const counts: Record<string, number> = {};
                  for (const c of myHand) counts[c] = (counts[c] ?? 0) + 1;
                  return (
                    <div className="grid grid-cols-4 gap-1.5 sm:gap-2.5">
                      {myHand.map((cardName, idx) => {
                        const accent = getChitAccentByName(cardName);
                        const matchCount = counts[cardName] ?? 1;
                        return (
                          <button
                            key={`${cardName}-${idx}`}
                            type="button"
                            disabled={!isMyTurn}
                            onClick={() => onPassChit(idx)}
                            aria-label={`Pass ${cardName} chit clockwise`}
                            className={`landscape-chit-card relative flex min-h-[62px] flex-col items-center justify-center rounded-xl border-2 border-dashed px-1 py-1.5 text-center transition-transform sm:min-h-[76px] sm:py-2 ${
                              isMyTurn
                                ? 'hover:-translate-y-0.5 active:translate-y-0 cursor-pointer'
                                : 'cursor-default opacity-85'
                            }`}
                            style={{
                              backgroundColor: '#f7f3e9',
                              borderColor: accent,
                              color: '#17191c',
                            }}
                          >
                            <span className="landscape-hide absolute left-1.5 top-1 text-[8px] font-bold uppercase tracking-wider text-[#6a6354] sm:text-[9px]">
                              {contentLang === 'bn' ? 'চিরকুট' : 'CHIT'}
                            </span>
                            {matchCount >= 2 && (
                              <span
                                className="tabular-nums absolute right-1 top-1 rounded px-1 text-[9px] font-extrabold text-[#17191c] sm:right-1.5 sm:text-[10px]"
                                style={{ backgroundColor: accent }}
                              >
                                ×{matchCount}
                              </span>
                            )}
                            <span className="text-sm font-extrabold leading-tight sm:text-base">
                              {cardName}
                            </span>
                            <span
                              className="mt-0.5 text-xs font-bold leading-tight"
                              style={{ color: '#2b473f' }}
                            >
                              {getChitBnByName(cardName)}
                            </span>
                            {isMyTurn && (
                              <span className="landscape-hide mt-0.5 text-[9px] font-bold uppercase tracking-wide text-[#8b572a]">
                                Pass →
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  );
                })()
              ) : (
                <div className="py-2 text-center text-xs text-[#b7cdc5]">
                  {contentLang === 'bn' ? 'দর্শক হিসেবে দেখছো' : 'Spectating this round'}
                </div>
              )}
            </section>
          )
        ) : room.config.mode === 'CHIT' ? (
          (() => {
            const locChit = myChit ? getLocalizedChit(myChit, contentLang) : null;
            const locPrompt = room.activePrompt
              ? getLocalizedPrompt(room.activePrompt, contentLang)
              : null;
            return (
              <section className="relative z-10 flex flex-col gap-2 rounded-xl border border-[#245e51] bg-[#0d2f27] p-2.5 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playChitFlip();
                    setChitOpen((o) => !o);
                  }}
                  className="flex min-h-[44px] items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left sm:max-w-[270px] sm:shrink-0"
                  style={{
                    backgroundColor: chitOpen && myChit ? '#123e33' : '#08201b',
                    borderColor: chitOpen && myChit ? myChit.accent : '#245e51',
                  }}
                >
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#b7cdc5]">
                      {contentLang === 'bn' ? 'তোমার গোপন চিরকুট' : 'Your Secret Chit'}
                    </div>
                    <div className="text-sm font-extrabold text-[#F7F3E9]">
                      {!myChit || !locChit
                        ? contentLang === 'bn'
                          ? 'দর্শক (Spectating)'
                          : 'Spectating'
                        : chitOpen
                          ? locChit.title
                          : contentLang === 'bn'
                            ? 'ট্যাপ করে দেখো (শুধু তুমি)'
                            : 'Tap to peek (private)'}
                    </div>
                    {chitOpen && locChit && (
                      <div className="text-[11px] leading-snug text-[#b7cdc5]">
                        {locChit.roleHint}
                      </div>
                    )}
                  </div>
                  {myChit &&
                    (chitOpen ? (
                      <EyeOff className="h-4 w-4 shrink-0 text-[#b7cdc5]" />
                    ) : (
                      <Eye className="h-4 w-4 shrink-0 text-[#F2B929]" />
                    ))}
                </button>

                <div className="min-w-0 flex-1 px-0.5">
                  <div className="text-[11px] font-bold text-[#F2B929]">
                    {locPrompt
                      ? locPrompt.title
                      : contentLang === 'bn'
                        ? 'ভয়েস প্রম্পট রাউন্ড'
                        : 'Prompt Round'}
                  </div>
                  <div className="text-xs leading-snug text-[#F7F3E9]">
                    {locPrompt
                      ? locPrompt.instruction
                      : contentLang === 'bn'
                        ? 'হোস্ট চাইলে ভয়েস রুমের জন্য নতুন প্রম্পট দিতে পারবে।'
                        : 'Host can draw a voice-room prompt.'}
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onToggleContentLang}
                    aria-label="Switch prompt and chit language between Bangla and English"
                    className="flex min-h-[38px] items-center whitespace-nowrap rounded-lg border border-[#F2B929]/50 bg-[#08201b] px-2.5 text-[11px] font-extrabold text-[#F2B929] hover:bg-[#17483d]"
                  >
                    {contentLang === 'bn' ? 'বাংলা / EN' : 'EN / বাংলা'}
                  </button>
                  {isHost && (
                    <>
                      <button
                        type="button"
                        onClick={onNextPrompt}
                        className="flex min-h-[38px] items-center gap-1 whitespace-nowrap rounded-lg border border-[#245e51] bg-[#08201b] px-2.5 text-xs font-bold text-[#F7F3E9] hover:bg-[#17483d]"
                      >
                        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                        Prompt
                      </button>
                      {!room.chitsRevealed && (
                        <button
                          type="button"
                          onClick={onRevealAllChits}
                          className="min-h-[38px] whitespace-nowrap rounded-lg bg-[#F2B929] px-2.5 text-xs font-extrabold text-[#17191c] hover:opacity-95"
                        >
                          Reveal
                        </button>
                      )}
                    </>
                  )}
                </div>
              </section>
            );
          })()
        ) : (
          <footer className="flex items-center justify-between gap-2 px-1 text-xs text-[#b7cdc5]">
            <span className="truncate">
              {room.lastCall
                ? `${contentLang === 'bn' ? 'শেষ কল:' : 'Last call:'} ${room.lastCall.fromName} → ${room.lastCall.toName}`
                : contentLang === 'bn'
                  ? 'বিট রিং দেখো — সময় শেষ হওয়ার আগেই অন্য সিটে ট্যাপ করো'
                  : 'Watch the beat ring — tap another seat before time runs out'}
            </span>
            <span className="tabular-nums hidden sm:inline">
              Best rally {room.bestRally}
            </span>
          </footer>
        )}
      </div>
    </div>
  );
}
