import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Smile, Volume2, VolumeX, X } from 'lucide-react';
import {
  cleanupRoomReactions,
  sendRoomReaction,
  subscribeRoomReactions,
  type RoomReactionDoc,
} from '../lib/onlineRooms.ts';
import { soundFx } from '../lib/sound.ts';

export interface ReactionOption {
  emoji: string;
  label: string;
}

export const REACTION_EMOJIS: ReactionOption[] = [
  { emoji: '😂', label: 'Laughing' },
  { emoji: '😭', label: 'Crying' },
  { emoji: '😎', label: 'Cool' },
  { emoji: '🔥', label: 'Fire' },
  { emoji: '❤️', label: 'Love' },
  { emoji: '😮', label: 'Surprised' },
  { emoji: '👏', label: 'Clapping' },
  { emoji: '💀', label: 'Dead' },
  { emoji: '🤔', label: 'Thinking' },
  { emoji: '😡', label: 'Angry' },
  { emoji: '🎉', label: 'Celebration' },
  { emoji: '💪', label: 'Strong' },
];

const COOLDOWN_MS = 2000;
const RATE_WINDOW_MS = 20_000;
const MAX_PER_WINDOW = 6;
const POPUP_LIFETIME_MS = 3200;
const MAX_ACTIVE_POPUPS = 10;
const MUTE_STORAGE_KEY = 'ws_reactions_muted_v1';

interface FloatingReaction {
  id: string;
  emoji: string;
  senderName: string;
  isSelf: boolean;
  isCelebration?: boolean;
  sideOffsetPct: number;
  delayMs: number;
  scale: number;
}

export function EmojiReactionSystem({
  roomCode,
  isOnlineMatch,
  localPlayerId,
  localPlayerName,
  matchStatus,
  resultType,
  winnerId,
  canSendOnline,
}: {
  roomCode?: string;
  isOnlineMatch: boolean;
  localPlayerId: string;
  localPlayerName: string;
  matchStatus: 'playing' | 'challenge' | 'finished';
  resultType: 'win' | 'draw' | 'cancelled' | null;
  winnerId: string | null;
  canSendOnline: boolean;
}) {
  const [panelOpen, setPanelOpen] = useState(false);
  const [muted, setMuted] = useState<boolean>(() => {
    try {
      return localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [popups, setPopups] = useState<FloatingReaction[]>([]);
  const [cooldownLeftMs, setCooldownLeftMs] = useState(0);
  const [rateNotice, setRateNotice] = useState<string | null>(null);

  const seenIdsRef = useRef<Set<string>>(new Set());
  const sentTimestampsRef = useRef<number[]>([]);
  const lastCelebrationKeyRef = useRef<string | null>(null);
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const panelRef = useRef<HTMLDivElement>(null);

  const toggleMuted = () => {
    setMuted((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(MUTE_STORAGE_KEY, String(next));
      } catch {
        // ignore storage quota
      }
      return next;
    });
  };

  const spawnPopup = useCallback(
    (item: {
      id: string;
      emoji: string;
      senderName: string;
      isSelf: boolean;
      isCelebration?: boolean;
      delayMs?: number;
      sideOffsetPct?: number;
      scale?: number;
    }) => {
      if (seenIdsRef.current.has(item.id)) return;
      seenIdsRef.current.add(item.id);
      if (seenIdsRef.current.size > 150) {
        const first = seenIdsRef.current.values().next().value;
        if (first) seenIdsRef.current.delete(first);
      }

      const floating: FloatingReaction = {
        id: item.id,
        emoji: item.emoji,
        senderName: item.senderName,
        isSelf: item.isSelf,
        isCelebration: item.isCelebration,
        sideOffsetPct: item.sideOffsetPct ?? 4 + Math.floor(Math.random() * 14),
        delayMs: item.delayMs ?? 0,
        scale: item.scale ?? (item.isCelebration ? 1.1 : 1),
      };

      setPopups((prev) => [...prev.slice(-(MAX_ACTIVE_POPUPS - 1)), floating]);

      window.setTimeout(() => {
        setPopups((prev) => prev.filter((p) => p.id !== floating.id));
      }, POPUP_LIFETIME_MS + floating.delayMs);
    },
    []
  );

  // Real-time Firestore listener for online multiplayer rooms
  useEffect(() => {
    if (!isOnlineMatch || !roomCode || !canSendOnline) return;

    const unsub = subscribeRoomReactions(
      roomCode,
      (doc: RoomReactionDoc) => {
        const isSelf = doc.senderId === localPlayerId;
        if (!isSelf && mutedRef.current) {
          seenIdsRef.current.add(doc.id);
          return;
        }
        if (!isSelf) {
          soundFx.play('reaction');
        }
        const shortName = isSelf ? 'You' : doc.senderName.trim().split(/\s+/)[0] || 'Opponent';
        spawnPopup({
          id: doc.id,
          emoji: doc.emoji,
          senderName: shortName,
          isSelf,
        });
      },
      (err) => {
        console.warn('Reaction subscription error:', err);
      }
    );

    return () => {
      unsub();
      cleanupRoomReactions(roomCode, localPlayerId).catch(() => {});
    };
  }, [isOnlineMatch, roomCode, canSendOnline, localPlayerId, spawnPopup]);

  // Victory / Match-End celebration reaction cascade
  useEffect(() => {
    if (matchStatus !== 'finished' || resultType === 'cancelled') {
      lastCelebrationKeyRef.current = null;
      return;
    }
    if (mutedRef.current) return;

    const celebKey = `${roomCode || 'local'}_${resultType}_${winnerId || 'draw'}`;
    if (lastCelebrationKeyRef.current === celebKey) return;
    lastCelebrationKeyRef.current = celebKey;

    const didWin = resultType === 'win' && winnerId === localPlayerId;
    const isDraw = resultType === 'draw';
    const sequence = didWin
      ? ['🎉', '🔥', '👏', '💪', '😎']
      : isDraw
        ? ['👏', '😎', '🎉']
        : ['👏', '❤️'];

    sequence.forEach((emoji, idx) => {
      const fromRight = idx % 2 === 0;
      spawnPopup({
        id: `celeb_${celebKey}_${idx}_${Date.now()}`,
        emoji,
        senderName: didWin ? 'Victory!' : isDraw ? 'Great match!' : 'Good game!',
        isSelf: fromRight,
        isCelebration: true,
        delayMs: idx * 190,
        sideOffsetPct: 5 + ((idx * 7) % 16),
        scale: 1.08 + (idx === 0 ? 0.14 : 0),
      });
    });
  }, [matchStatus, resultType, winnerId, localPlayerId, roomCode, spawnPopup]);

  // Smooth cooldown ticker
  useEffect(() => {
    if (cooldownLeftMs <= 0) return;
    const id = window.setInterval(() => {
      setCooldownLeftMs((prev) => (prev <= 100 ? 0 : prev - 100));
    }, 100);
    return () => window.clearInterval(id);
  }, [cooldownLeftMs > 0]);

  // Clear transient rate notice
  useEffect(() => {
    if (!rateNotice) return;
    const t = window.setTimeout(() => setRateNotice(null), 2200);
    return () => window.clearTimeout(t);
  }, [rateNotice]);

  // Close panel on outside tap
  useEffect(() => {
    if (!panelOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setPanelOpen(false);
      }
    };
    window.addEventListener('pointerdown', handlePointerDown);
    return () => window.removeEventListener('pointerdown', handlePointerDown);
  }, [panelOpen]);

  const handleSelectEmoji = async (emoji: string) => {
    const now = Date.now();
    sentTimestampsRef.current = sentTimestampsRef.current.filter((t) => now - t < RATE_WINDOW_MS);

    if (cooldownLeftMs > 0) {
      setRateNotice(`Wait ${(cooldownLeftMs / 1000).toFixed(1)}s before reacting again.`);
      return;
    }
    if (sentTimestampsRef.current.length >= MAX_PER_WINDOW) {
      setRateNotice('Too many reactions — take a short breather!');
      return;
    }

    sentTimestampsRef.current.push(now);
    setCooldownLeftMs(COOLDOWN_MS);
    setRateNotice(null);
    setPanelOpen(false);
    soundFx.play('reaction');

    if (isOnlineMatch && roomCode && canSendOnline) {
      const localId = `rx_${now}_${Math.random().toString(36).slice(2, 8)}`;
      // Optimistic instant display for the sender
      spawnPopup({
        id: localId,
        emoji,
        senderName: 'You',
        isSelf: true,
      });
      try {
        await sendRoomReaction({
          reactionId: localId,
          roomCode,
          senderId: localPlayerId,
          senderName: localPlayerName,
          emoji,
        });
      } catch (err) {
        console.warn('Could not broadcast reaction:', err);
        setRateNotice('Reaction failed to send.');
      }
    } else {
      spawnPopup({
        id: `local_${now}_${Math.random().toString(36).slice(2, 7)}`,
        emoji,
        senderName: 'You',
        isSelf: true,
      });
    }
  };

  const cooldownPct = Math.min(100, Math.round((cooldownLeftMs / COOLDOWN_MS) * 100));

  return (
    <>
      {/* Non-blocking Floating Animated Emoji Layer (Left = Opponent, Right = You) */}
      <div
        className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
        aria-live="polite"
        aria-atomic="false"
      >
        {popups.map((item) => (
          <div
            key={item.id}
            style={{
              bottom: item.isCelebration ? '16%' : '18%',
              ...(item.isSelf
                ? { right: `${item.sideOffsetPct}%` }
                : { left: `${item.sideOffsetPct}%` }),
              animationDelay: `${item.delayMs}ms`,
            }}
            className="ws-reaction-float absolute flex flex-col items-center gap-1 opacity-0"
          >
            <span
              className="select-none drop-shadow-[0_6px_16px_rgba(0,0,0,0.35)] leading-none"
              style={{ fontSize: `${Math.round(52 * item.scale)}px` }}
              role="img"
              aria-label={item.emoji}
            >
              {item.emoji}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold ws-surface border shadow-md backdrop-blur-md whitespace-nowrap">
              {item.senderName}
            </span>
          </div>
        ))}
      </div>

      {/* Floating Reaction Trigger & Rounded Emoji Panel (Online Multiplayer) */}
      {isOnlineMatch && (
        <div
          ref={panelRef}
          className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:bottom-6 right-3 sm:right-6 z-40 flex flex-col items-end gap-2.5"
        >
          {rateNotice && (
            <div className="px-3 py-1.5 rounded-xl ws-surface border shadow-lg text-xs font-medium backdrop-blur-md ws-anim-fade max-w-[calc(100vw-1.5rem)]">
              {rateNotice}
            </div>
          )}

          {panelOpen && (
            <div
              className="ws-reaction-panel w-[272px] sm:w-[296px] max-w-[calc(100vw-1.5rem)] rounded-2xl border border-[var(--ws-border)] bg-[var(--ws-surface)]/92 backdrop-blur-xl shadow-2xl p-3 space-y-2.5"
              role="dialog"
              aria-label="Emoji reactions"
            >
              <div className="flex items-center justify-between gap-2 px-1">
                <span className="text-xs font-display font-semibold tracking-wide">
                  Send Reaction
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={toggleMuted}
                    aria-label={muted ? 'Unmute incoming reactions' : 'Mute incoming reactions'}
                    title={muted ? 'Reactions muted — tap to enable' : 'Mute incoming reactions'}
                    className={`h-7 px-2 rounded-lg border text-[11px] font-medium flex items-center gap-1 cursor-pointer transition-colors ${
                      muted
                        ? 'ws-surface-2 text-[var(--ws-danger)] border-[var(--ws-danger)]/40'
                        : 'ws-surface-2 ws-muted hover:text-[var(--ws-text)]'
                    }`}
                  >
                    {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    <span>{muted ? 'Muted' : 'On'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPanelOpen(false)}
                    aria-label="Close reactions"
                    className="w-7 h-7 rounded-lg ws-surface-2 border flex items-center justify-center ws-muted hover:text-[var(--ws-text)] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {REACTION_EMOJIS.map((opt) => (
                  <button
                    key={opt.emoji}
                    type="button"
                    disabled={cooldownLeftMs > 0}
                    onClick={() => handleSelectEmoji(opt.emoji)}
                    title={opt.label}
                    aria-label={opt.label}
                    className="h-12 rounded-xl ws-surface-2 border border-transparent hover:border-[var(--ws-accent)] active:scale-90 transition-all flex items-center justify-center text-2xl cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <span role="img" aria-hidden="true">
                      {opt.emoji}
                    </span>
                  </button>
                ))}
              </div>

              {cooldownLeftMs > 0 && (
                <div className="h-1 w-full rounded-full ws-surface-2 overflow-hidden">
                  <div
                    className="h-full ws-accent-bg transition-all duration-100"
                    style={{ width: `${cooldownPct}%` }}
                  />
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => setPanelOpen((v) => !v)}
            aria-label={panelOpen ? 'Close emoji reactions' : 'Open emoji reactions'}
            title="Reactions"
            className={`relative w-12 h-12 rounded-full border shadow-xl backdrop-blur-md flex items-center justify-center cursor-pointer transition-transform active:scale-95 ${
              panelOpen
                ? 'ws-accent-bg border-transparent'
                : 'bg-[var(--ws-surface)]/90 border-[var(--ws-border)] hover:border-[var(--ws-accent)]'
            }`}
          >
            {panelOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Smile className="w-5 h-5 ws-accent-text" />
            )}
            {muted && !panelOpen && (
              <span
                className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[var(--ws-danger)] border-2 border-[var(--ws-bg)]"
                title="Incoming reactions muted"
              />
            )}
          </button>
        </div>
      )}
    </>
  );
}
