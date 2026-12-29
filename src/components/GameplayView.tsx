import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Flag,
  HelpCircle,
  RotateCcw,
  Send,
  ShieldAlert,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type {
  ActiveGameSession,
  BoardStyle,
  ButtonStyle,
} from '../shared/types.ts';
import { getLanguageMeta, toGraphemes } from '../shared/wordEngine.ts';
import { getUiStrings } from '../lib/i18n.ts';
import { Avatar, getButtonRadiusClass, WordTiles } from './ui/Primitives.tsx';
import { EmojiReactionSystem } from './EmojiReactions.tsx';

interface GameplayViewProps {
  session: ActiveGameSession;
  uiLanguage: ActiveGameSession['language'];
  localPlayerId: string;
  soundEnabled: boolean;
  onToggleSound: () => void;
  buttonStyle: ButtonStyle;
  boardStyle: BoardStyle;
  connectionStatus: 'connecting' | 'connected' | 'disconnected';
  clockOffsetMs?: number;
  feedback: { tone: 'success' | 'error' | 'info'; message: string } | null;
  onSubmitWord: (word: string) => void;
  onDeclareStuck: () => void;
  onSubmitProof: (word: string) => void;
  onGiveUpChallenge: () => void;
  onTimeExpired?: () => void;
  onResign: () => void;
  onExit: () => void;
  onRematch: () => void;
}

function formatTimerDisplay(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  if (safe >= 60) {
    const mins = Math.floor(safe / 60);
    const secs = safe % 60;
    return `${mins}:${String(secs).padStart(2, '0')}`;
  }
  return `${safe}s`;
}

export function GameplayView({
  session,
  uiLanguage,
  localPlayerId,
  soundEnabled,
  onToggleSound,
  buttonStyle,
  boardStyle,
  connectionStatus,
  clockOffsetMs = 0,
  feedback,
  onSubmitWord,
  onDeclareStuck,
  onSubmitProof,
  onGiveUpChallenge,
  onTimeExpired,
  onResign,
  onExit,
  onRematch,
}: GameplayViewProps) {
  const strings = getUiStrings(uiLanguage);
  const langMeta = getLanguageMeta(session.language);
  const [input, setInput] = useState('');
  const [remainingSec, setRemainingSec] = useState<number | null>(session.timerSeconds);
  const [shake, setShake] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const expiredDeadlineRef = useRef<number | null>(null);
  const onTimeExpiredRef = useRef(onTimeExpired);
  onTimeExpiredRef.current = onTimeExpired;

  const btnRadius = getButtonRadiusClass(buttonStyle);
  const isOnline = session.mode === 'online' || session.mode === 'quick';
  const currentPlayer = session.players[session.currentPlayerIndex];
  const isLocalTurn = !isOnline || currentPlayer.id === localPlayerId;
  const lastMove = session.moves[session.moves.length - 1];
  const isChallengeActive = session.status === 'challenge' && session.challenge?.active;
  const isChallengeResponder =
    isChallengeActive && (!isOnline || session.challenge?.responderId === localPlayerId);

  useEffect(() => {
    if (feedback?.tone === 'error') {
      setShake(true);
      const t = window.setTimeout(() => setShake(false), 260);
      return () => window.clearTimeout(t);
    }
    if (feedback?.tone === 'success') {
      setInput('');
    }
  }, [feedback]);

  const activeDeadline =
    session.status === 'finished'
      ? null
      : isChallengeActive
        ? (session.challenge?.expiresAt ?? null)
        : (session.turnDeadline ?? null);

  const isTimeExpired =
    session.status !== 'finished' &&
    activeDeadline !== null &&
    remainingSec !== null &&
    remainingSec <= 0;

  useEffect(() => {
    if (session.status === 'finished' || activeDeadline === null) {
      setRemainingSec(null);
      if (session.status === 'finished') {
        expiredDeadlineRef.current = null;
      }
      return;
    }

    const syncRemaining = () => {
      const now = Date.now() + clockOffsetMs;
      const secs = Math.max(0, Math.ceil((activeDeadline - now) / 1000));
      setRemainingSec(secs);
      if (secs <= 0 && expiredDeadlineRef.current !== activeDeadline) {
        expiredDeadlineRef.current = activeDeadline;
        onTimeExpiredRef.current?.();
      }
    };

    syncRemaining();
    const id = window.setInterval(syncRemaining, 250);
    const handleVis = () => syncRemaining();
    document.addEventListener('visibilitychange', handleVis);
    window.addEventListener('focus', handleVis);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', handleVis);
      window.removeEventListener('focus', handleVis);
    };
  }, [activeDeadline, clockOffsetMs, session.status]);

  useEffect(() => {
    if (session.status !== 'finished' && !isTimeExpired) {
      inputRef.current?.focus();
    }
  }, [session.currentWord, session.status, isTimeExpired]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (session.status === 'finished' || isTimeExpired) return;
    if (activeDeadline !== null && Date.now() + clockOffsetMs >= activeDeadline) {
      setRemainingSec(0);
      if (expiredDeadlineRef.current !== activeDeadline) {
        expiredDeadlineRef.current = activeDeadline;
        onTimeExpiredRef.current?.();
      }
      return;
    }
    const cleaned = input.trim();
    if (!cleaned) return;
    if (isChallengeActive) {
      onSubmitProof(cleaned);
    } else {
      onSubmitWord(cleaned);
    }
  };

  const expectedLen = toGraphemes(session.currentWord).length;

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6">
      {/* Compact Game Header */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-4 pb-3 sm:pb-4 border-b border-[var(--ws-border-subtle)]">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm ws-muted min-w-0">
          <span className="font-semibold text-[var(--ws-text)] capitalize">{session.mode} Match</span>
          <span aria-hidden="true">·</span>
          <span>{langMeta.name}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-num">{expectedLen} letters</span>
          {session.mode === 'daily' && session.targetChain && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">
                Chain {session.moves.length}/{session.targetChain}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isOnline && (
            <span className="inline-flex items-center gap-1 text-xs ws-muted px-1.5">
              {connectionStatus === 'connected' ? (
                <>
                  <Wifi className="w-3.5 h-3.5 ws-accent-text" />
                  <span className="hidden sm:inline">Connected</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-[var(--ws-warning)]" />
                  <span className="hidden sm:inline">{connectionStatus === 'connecting' ? 'Reconnecting' : 'Offline'}</span>
                </>
              )}
            </span>
          )}
          {remainingSec !== null && session.status !== 'finished' && (
            <span
              role="timer"
              aria-live="polite"
              className={`font-mono-num text-xs sm:text-sm font-semibold px-2.5 sm:px-3 py-1.5 rounded-lg border ${
                remainingSec === 0
                  ? 'bg-[var(--ws-danger)]/15 border-[var(--ws-danger)] text-[var(--ws-danger)]'
                  : remainingSec <= 10
                    ? 'ws-surface-2 border-[var(--ws-danger)]/50 text-[var(--ws-danger)]'
                    : 'ws-surface-2 border-transparent text-[var(--ws-text)]'
              }`}
            >
              {remainingSec === 0 ? "TIME'S UP" : formatTimerDisplay(remainingSec)}
            </span>
          )}
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
            className={`w-9 h-9 sm:w-10 sm:h-10 ${btnRadius} ws-surface border flex items-center justify-center ws-muted hover:text-[var(--ws-text)] cursor-pointer`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onResign}
            className={`px-3 sm:px-3.5 h-9 sm:h-10 ${btnRadius} ws-surface border text-xs font-medium ws-muted hover:text-[var(--ws-danger)] flex items-center gap-1.5 cursor-pointer whitespace-nowrap`}
          >
            <Flag className="w-3.5 h-3.5" />
            <span>{session.status === 'finished' ? 'Exit' : strings.resign}</span>
          </button>
        </div>
      </div>

      {/* Reconnection Banner */}
      {isOnline && connectionStatus !== 'connected' && (
        <div className="ws-surface border border-[var(--ws-warning)] rounded-xl p-3 text-xs sm:text-sm flex items-center gap-2.5 text-[var(--ws-warning)]">
          <WifiOff className="w-4 h-4 shrink-0" />
          <span>Connection interrupted. Your match state is preserved and we are attempting to reconnect automatically.</span>
        </div>
      )}

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
        {/* Arena */}
        <div className="lg:col-span-8 space-y-4 sm:space-y-6 min-w-0">
          {/* Player Turn Bar */}
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            {session.players.map((p, idx) => {
              const active = session.status === 'playing' && session.currentPlayerIndex === idx;
              const isChallengeTarget = isChallengeActive && session.challenge?.responderId === p.id;
              return (
                <div
                  key={p.id}
                  className={`p-2.5 sm:p-3.5 rounded-2xl border flex items-center gap-2 sm:gap-3 min-w-0 transition-colors ${
                    active || isChallengeTarget ? 'ws-surface-2 border-[var(--ws-accent)]' : 'ws-surface opacity-75'
                  }`}
                >
                  <Avatar avatarId={p.avatarId} name={p.name} size={36} className="sm:w-10 sm:h-10" />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs sm:text-sm font-semibold truncate">{p.name}</div>
                    <div className="text-[11px] sm:text-xs ws-muted font-mono-num truncate">
                      {isChallengeTarget
                        ? 'Must prove word'
                        : active
                          ? isOnline && p.id === localPlayerId
                            ? strings.yourTurn
                            : 'Active turn'
                          : p.rating
                            ? `Rating ${p.rating}`
                            : 'Waiting'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Center Word Board */}
          <div className={`ws-surface border rounded-2xl sm:rounded-3xl p-4 sm:p-10 text-center space-y-5 sm:space-y-6 ${shake ? 'ws-anim-shake' : ''}`}>
            <div className="space-y-1">
              <div className="text-xs ws-muted">
                {isChallengeActive ? strings.stuckChallengeTitle : strings.currentWord}
                {' · '}
                {session.usedWords.length} {session.usedWords.length === 1 ? 'word' : 'words'} used
              </div>
              {lastMove && (
                <div className="text-xs ws-accent-text font-mono-num break-words">
                  {lastMove.playerName}: {lastMove.previousWord} → {lastMove.word} ({lastMove.fromChar}→{lastMove.toChar})
                </div>
              )}
            </div>

            <WordTiles
              word={isChallengeActive ? session.challenge!.targetWord : session.currentWord}
              highlightIndex={lastMove?.word === session.currentWord ? lastMove.changedIndex : -1}
              size="xl"
              boardStyle={boardStyle}
              dir={langMeta.dir}
            />

            {/* Challenge Banner */}
            {isChallengeActive && session.challenge && (
              <div className="ws-surface-2 border border-[var(--ws-warning)] rounded-2xl p-3.5 sm:p-4 space-y-2 text-sm">
                <div className="flex items-center justify-center gap-2 font-semibold text-[var(--ws-warning)]">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>{session.challenge.declaredByName} declared: I’M STUCK</span>
                </div>
                <p className="ws-muted text-xs max-w-md mx-auto">
                  {isChallengeResponder
                    ? strings.stuckChallengeDesc
                    : `Waiting for ${session.challenge.responderName} to prove a valid unused word.`}
                </p>
              </div>
            )}

            {/* Time Expired Banner */}
            {isTimeExpired && (
              <div
                role="alert"
                className="ws-surface-2 border border-[var(--ws-danger)] rounded-2xl p-3.5 text-center space-y-1"
              >
                <div className="text-sm font-display font-bold text-[var(--ws-danger)]">TIME&apos;S UP!</div>
                <p className="text-xs ws-muted">Finalizing the match result. No further moves are accepted.</p>
              </div>
            )}

            {/* Word Input Form */}
            {session.status !== 'finished' && (
              <form onSubmit={handleFormSubmit} className="max-w-md mx-auto space-y-3">
                <div className="flex gap-2">
                  <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    dir={langMeta.dir}
                    onChange={(e) => setInput(e.target.value)}
                    disabled={
                      isTimeExpired ||
                      (isOnline && !isLocalTurn && !isChallengeActive) ||
                      (isChallengeActive && !isChallengeResponder)
                    }
                    placeholder={
                      isTimeExpired
                        ? "Time's up"
                        : isChallengeActive
                          ? `Prove a ${expectedLen}-letter word`
                          : `${strings.enterWordPlaceholder} (${expectedLen} letters)`
                    }
                    maxLength={expectedLen + 8}
                    autoComplete="off"
                    autoCapitalize="characters"
                    autoCorrect="off"
                    enterKeyHint="send"
                    spellCheck={false}
                    className={`flex-1 min-w-0 h-12 px-3 sm:px-4 ${btnRadius} ws-surface-2 border border-[var(--ws-border-subtle)] text-center font-display text-base sm:text-lg font-semibold tracking-wider placeholder:text-xs sm:placeholder:text-sm placeholder:font-normal placeholder:tracking-normal placeholder:text-[var(--ws-muted)] focus:border-[var(--ws-accent)] focus:outline-none disabled:opacity-50`}
                  />
                  <button
                    type="submit"
                    disabled={
                      isTimeExpired ||
                      !input.trim() ||
                      (isOnline && !isLocalTurn && !isChallengeActive) ||
                      (isChallengeActive && !isChallengeResponder)
                    }
                    className={`h-12 px-4 sm:px-6 ${btnRadius} ws-accent-bg font-semibold text-xs sm:text-sm flex items-center gap-1.5 sm:gap-2 cursor-pointer disabled:opacity-40 whitespace-nowrap shrink-0`}
                  >
                    <Send className="w-4 h-4" />
                    <span>{isChallengeActive ? strings.proveWord : strings.submitWord}</span>
                  </button>
                </div>

                {/* Live Feedback */}
                {feedback && (
                  <div
                    role="status"
                    className={`text-xs sm:text-sm flex items-center justify-center gap-2 ${
                      feedback.tone === 'success'
                        ? 'ws-accent-text'
                        : feedback.tone === 'error'
                          ? 'text-[var(--ws-danger)]'
                          : 'ws-muted'
                    }`}
                  >
                    {feedback.tone === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                    ) : feedback.tone === 'error' ? (
                      <AlertCircle className="w-4 h-4 shrink-0" />
                    ) : (
                      <HelpCircle className="w-4 h-4 shrink-0" />
                    )}
                    <span className="break-words">{feedback.message}</span>
                  </div>
                )}

                {/* Action Strip */}
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1 sm:pt-2">
                  {!isChallengeActive ? (
                    <button
                      type="button"
                      onClick={onDeclareStuck}
                      disabled={isTimeExpired || (isOnline && !isLocalTurn)}
                      className={`px-4 h-10 ${btnRadius} ws-surface-2 border border-[var(--ws-warning)]/40 text-xs font-semibold text-[var(--ws-warning)] hover:border-[var(--ws-warning)] flex items-center gap-1.5 cursor-pointer disabled:opacity-40 whitespace-nowrap`}
                    >
                      <ShieldAlert className="w-3.5 h-3.5" />
                      <span>{strings.imStuck}</span>
                    </button>
                  ) : (
                    isChallengeResponder && (
                      <button
                        type="button"
                        onClick={onGiveUpChallenge}
                        disabled={isTimeExpired}
                        className={`px-4 h-10 ${btnRadius} ws-surface-2 border text-xs font-semibold ws-muted hover:text-[var(--ws-text)] cursor-pointer disabled:opacity-40 whitespace-nowrap`}
                      >
                        {strings.giveUpDraw}
                      </button>
                    )
                  )}
                </div>
              </form>
            )}

            {session.status === 'finished' && (
              <div className="ws-surface-2 border rounded-2xl p-5 sm:p-6 space-y-4">
                {session.endReason?.includes("TIME'S UP") && (
                  <div className="text-xs font-mono-num font-bold tracking-wider uppercase text-[var(--ws-danger)]">
                    TIME&apos;S UP
                  </div>
                )}
                <div className="text-xl sm:text-2xl font-display font-bold">
                  {session.resultType === 'draw'
                    ? 'Match Draw'
                    : session.winnerName
                      ? `${session.winnerName} Wins`
                      : 'Match Ended'}
                </div>
                <p className="text-xs sm:text-sm ws-muted max-w-md mx-auto">{session.endReason}</p>
                <div className="flex flex-wrap justify-center gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    onClick={onRematch}
                    className={`px-5 py-2.5 ${btnRadius} ws-accent-bg text-sm font-semibold flex items-center gap-2 cursor-pointer`}
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>{strings.playAgain}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onExit}
                    className={`px-5 py-2.5 ${btnRadius} ws-surface border text-sm font-medium cursor-pointer`}
                  >
                    Back to Hub
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Word History */}
        <aside className="lg:col-span-4 ws-surface border rounded-2xl p-4 sm:p-5 space-y-3 sm:space-y-4 min-w-0">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-display font-semibold">{strings.wordHistory}</h3>
            <span className="text-xs ws-muted font-mono-num">{session.usedWords.length} total</span>
          </div>

          <div className="space-y-2 max-h-[260px] lg:max-h-[380px] overflow-y-auto pr-1">
            <div className="w-full px-3 py-2 rounded-lg ws-surface-2 flex items-center justify-between text-sm">
              <span className="font-mono-num font-semibold">{session.startingWord}</span>
              <span className="text-xs ws-muted">Start</span>
            </div>

            {session.moves.map((m, i) => (
              <div
                key={m.id}
                className="w-full px-3 py-2 rounded-lg ws-surface-2 flex items-center justify-between gap-2 text-sm"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-xs ws-muted font-mono-num shrink-0">{i + 1}.</span>
                  <span className="font-mono-num font-semibold">{m.word}</span>
                  {m.isProof && <span className="text-xs ws-accent-text shrink-0">Proof</span>}
                </div>
                <span className="text-xs ws-muted truncate max-w-[110px]">{m.playerName}</span>
              </div>
            ))}
          </div>

          {session.mistakes && session.mistakes.length > 0 && (
            <div className="pt-3 border-t border-[var(--ws-border-subtle)] space-y-2">
              <div className="text-xs font-semibold ws-muted">Review Mistakes ({session.mistakes.length})</div>
              <div className="space-y-1.5 max-h-32 overflow-y-auto">
                {session.mistakes.map((mk, idx) => (
                  <div key={idx} className="text-xs ws-muted break-words">
                    <span className="text-[var(--ws-danger)] font-mono-num">{mk.attempted}</span> · {mk.reason}
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>

      <EmojiReactionSystem
        roomCode={session.roomCode}
        isOnlineMatch={isOnline}
        localPlayerId={localPlayerId}
        localPlayerName={session.players.find((p) => p.id === localPlayerId)?.name || 'Player'}
        matchStatus={session.status}
        resultType={session.resultType}
        winnerId={session.winnerId}
        canSendOnline={isOnline && Boolean(session.roomCode) && connectionStatus === 'connected'}
      />
    </div>
  );
}
