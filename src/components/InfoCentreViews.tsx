import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  FileText,
  HelpCircle,
  Info,
  Mail,
  Play,
  Scale,
  Search,
  Send,
  Shield,
  ShieldAlert,
  Users,
  Wifi,
} from 'lucide-react';
import type { BoardStyle, ButtonStyle, ScreenId } from '../shared/types.ts';
import { getButtonRadiusClass, WordTiles } from './ui/Primitives.tsx';
import { AdSlot } from './AdSlot.tsx';

const LAST_UPDATED = 'December 29, 2026';
const SUPPORT_EMAIL = 'projectict81@gmail.com';

interface InfoCommonProps {
  buttonStyle: ButtonStyle;
  boardStyle?: BoardStyle;
  onNavigate: (screen: ScreenId) => void;
}

interface SupportFormProps {
  buttonStyle: ButtonStyle;
  isSignedIn: boolean;
  defaultEmail?: string;
  defaultName?: string;
  onSignInPrompt: () => void;
  onSubmitSupport: (payload: {
    name: string;
    email: string;
    category: string;
    description: string;
  }) => Promise<{ ok: boolean; message: string }>;
  heading?: string;
  intro?: string;
}

const SUPPORT_CATEGORIES = [
  { value: 'multiplayer', label: 'Online multiplayer & connections' },
  { value: 'room-code', label: 'Room codes & invitations' },
  { value: 'dictionary', label: 'Dictionary & word validation' },
  { value: 'timer', label: 'Match timer issue' },
  { value: 'account', label: 'Sign-in, profile & avatars' },
  { value: 'bug', label: 'Bug report' },
  { value: 'feedback', label: 'Game feedback or suggestion' },
  { value: 'privacy', label: 'Privacy or data request' },
  { value: 'other', label: 'Other inquiry' },
] as const;

function isStaticHosting(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.location.hostname.endsWith('.github.io') ||
    window.location.protocol === 'file:' ||
    window.location.protocol === 'capacitor:'
  );
}

function SupportRequestForm({
  buttonStyle,
  isSignedIn,
  defaultEmail = '',
  defaultName = '',
  onSignInPrompt,
  onSubmitSupport,
  heading = 'Submit a Support Request',
  intro = 'Describe what happened and we will log your message for review.',
}: SupportFormProps) {
  const [name, setName] = useState(defaultName);
  const [email, setEmail] = useState(defaultEmail);
  const [category, setCategory] = useState<string>('bug');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ tone: 'success' | 'error'; message: string } | null>(null);
  const btnRadius = getButtonRadiusClass(buttonStyle);
  const staticGuest = isStaticHosting() && !isSignedIn;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    const trimmedEmail = email.trim();
    const trimmedDesc = description.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setStatus({ tone: 'error', message: 'Please enter a valid email address so we can reply.' });
      return;
    }
    if (trimmedDesc.length < 10) {
      setStatus({ tone: 'error', message: 'Please include at least 10 characters describing your issue or feedback.' });
      return;
    }
    if (staticGuest) {
      setStatus({
        tone: 'error',
        message: 'Direct form submission on this hosted copy requires signing in with Google so your message can be saved securely.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await onSubmitSupport({
        name: name.trim(),
        email: trimmedEmail,
        category,
        description: trimmedDesc,
      });
      if (res.ok) {
        setStatus({ tone: 'success', message: res.message });
        setDescription('');
      } else {
        setStatus({ tone: 'error', message: res.message });
      }
    } catch {
      setStatus({
        tone: 'error',
        message: 'Could not send your message right now. Please check your connection and try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="ws-surface border rounded-2xl p-6 space-y-4">
      <div className="space-y-1">
        <h2 className="text-lg sm:text-xl font-display font-bold">{heading}</h2>
        <p className="text-xs sm:text-sm ws-muted">{intro}</p>
      </div>

      {staticGuest && (
        <div className="ws-surface-2 border border-[var(--ws-warning)]/50 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="flex items-start gap-2.5 max-w-xl">
            <AlertCircle className="w-4 h-4 text-[var(--ws-warning)] shrink-0 mt-0.5" />
            <p className="ws-muted">
              On static hosting, direct form submissions are saved securely to the Word Switch review queue after signing in with Google—or you can email{' '}
              <a href={`mailto:${SUPPORT_EMAIL}`} className="ws-accent-text underline">
                {SUPPORT_EMAIL}
              </a>{' '}
              directly.
            </p>
          </div>
          <button
            type="button"
            onClick={onSignInPrompt}
            className={`px-4 h-9 ${btnRadius} ws-accent-bg text-xs font-semibold cursor-pointer whitespace-nowrap`}
          >
            Sign in with Google
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="space-y-1.5 text-sm">
            <span className="text-xs ws-muted">Name (optional)</span>
            <input
              type="text"
              value={name}
              maxLength={80}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className={`w-full h-11 px-3.5 ${btnRadius} ws-surface-2 border border-[var(--ws-border-subtle)] text-sm focus:border-[var(--ws-accent)] focus:outline-none`}
            />
          </label>
          <label className="space-y-1.5 text-sm">
            <span className="text-xs ws-muted">Email address *</span>
            <input
              type="email"
              required
              value={email}
              maxLength={160}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={`w-full h-11 px-3.5 ${btnRadius} ws-surface-2 border border-[var(--ws-border-subtle)] text-sm focus:border-[var(--ws-accent)] focus:outline-none`}
            />
          </label>
        </div>

        <label className="space-y-1.5 text-sm block">
          <span className="text-xs ws-muted">Issue category</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={`w-full h-11 px-3 ${btnRadius} ws-surface-2 border border-[var(--ws-border-subtle)] text-sm`}
          >
            {SUPPORT_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1.5 text-sm block">
          <span className="text-xs ws-muted">Description *</span>
          <textarea
            required
            rows={4}
            minLength={10}
            maxLength={1500}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Share steps to reproduce, device type (Android, iPhone, desktop), or your suggestion..."
            className={`w-full p-3.5 ${btnRadius} ws-surface-2 border border-[var(--ws-border-subtle)] text-sm focus:border-[var(--ws-accent)] focus:outline-none`}
          />
          <span className="text-[11px] ws-muted block text-right font-mono-num">
            {description.length}/1500
          </span>
        </label>

        {status && (
          <div
            role="status"
            className={`p-3 rounded-xl text-xs sm:text-sm flex items-start gap-2 border ${
              status.tone === 'success'
                ? 'ws-surface-2 border-[var(--ws-accent)] ws-accent-text'
                : 'ws-surface-2 border-[var(--ws-danger)] text-[var(--ws-danger)]'
            }`}
          >
            {status.tone === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{status.message}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className={`px-6 h-11 ${btnRadius} ws-accent-bg text-sm font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-50`}
        >
          <Send className="w-4 h-4" />
          <span>{submitting ? 'Sending...' : 'Send Message'}</span>
        </button>
      </form>
    </section>
  );
}

/* ---------------- 2.1 ABOUT WORD SWITCH ---------------- */
export function AboutView({ buttonStyle, onNavigate }: InfoCommonProps) {
  const btnRadius = getButtonRadiusClass(buttonStyle);
  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <header className="space-y-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold ws-accent-text">
          <Info className="w-4 h-4" />
          <span>ABOUT WORD SWITCH</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-display font-extrabold tracking-tight">
          One Letter. Endless Vocabulary.
        </h1>
        <p className="text-sm sm:text-base ws-muted leading-relaxed">
          Word Switch is a modern, fast-paced word ladder game built to make spelling, vocabulary building, and critical thinking genuinely social across phones, tablets, and desktops.
        </p>
      </header>

      <section className="ws-surface border rounded-2xl p-6 space-y-3">
        <h2 className="text-lg font-display font-bold">What Word Switch Is</h2>
        <p className="text-sm ws-muted leading-relaxed">
          At its heart, Word Switch starts with a single word and challenges players to take turns changing exactly one letter to form a brand-new valid English word (or a word in one of nine other supported languages) of the exact same length—without repeating any word already used in the match.
        </p>
        <p className="text-sm ws-muted leading-relaxed">
          Whether you are sharpening your recall against the computer bot, sharing a single phone offline with a friend, or competing live in a room code match across continents, every turn rewards clear thinking and sharp observation.
        </p>
      </section>

      <AdSlot slotId="AD_CONTENT" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="ws-surface border rounded-2xl p-5 space-y-2">
          <h2 className="text-base font-display font-bold">Educational Purpose</h2>
          <p className="text-sm ws-muted leading-relaxed">
            Word Switch turns active recall into play. Recognizing word families, vowel swaps, plurals, and verb tenses helps learners retain spelling naturally while keeping screen time constructive.
          </p>
        </section>
        <section className="ws-surface border rounded-2xl p-5 space-y-2">
          <h2 className="text-base font-display font-bold">Critical Thinking &amp; Competition</h2>
          <p className="text-sm ws-muted leading-relaxed">
            Every choice narrows the board. Players balance fast scanning with tactical foresight—avoiding exhausted word groups, managing optional countdown timers, and knowing when to call an &ldquo;I&rsquo;m Stuck&rdquo; challenge.
          </p>
        </section>
      </div>

      <section className="ws-surface border rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-display font-bold">Online vs. Offline Modes</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="ws-surface-2 rounded-xl p-4 space-y-1.5">
            <div className="flex items-center gap-2 font-semibold">
              <Wifi className="w-4 h-4 ws-accent-text" />
              <span>Online Multiplayer</span>
            </div>
            <p className="text-xs ws-muted leading-relaxed">
              Create private or public rooms with custom or random room codes, share invite links via WhatsApp, Telegram, or SMS, or enter Quick Match for skill-based pairing synced in real time via Firebase.
            </p>
          </div>
          <div className="ws-surface-2 rounded-xl p-4 space-y-1.5">
            <div className="flex items-center gap-2 font-semibold">
              <Users className="w-4 h-4 ws-accent-text" />
              <span>Offline Two-Player &amp; Practice</span>
            </div>
            <p className="text-xs ws-muted leading-relaxed">
              Pass-and-play side by side on a single device with zero internet required, or train solo across five computer bot difficulty levels from Beginner to Expert.
            </p>
          </div>
        </div>
      </section>

      <section className="ws-surface border rounded-2xl p-6 space-y-3">
        <h2 className="text-lg font-display font-bold">Vision &amp; Mission</h2>
        <p className="text-sm ws-muted leading-relaxed">
          Our mission is to build an accessible, distraction-free, multilingual word game that runs smoothly even on modest mobile phones and brings friends, families, and classrooms together around language.
        </p>
        <p className="text-sm ws-muted leading-relaxed">
          Our vision is a growing community hub combining competitive word play with practical educational guides through the Word Switch Learning Centre and Dictionary.
        </p>
      </section>

      <div className="flex flex-wrap gap-3 pt-2">
        <button type="button" onClick={() => onNavigate('modes')} className={`px-5 h-11 ${btnRadius} ws-accent-bg text-sm font-semibold cursor-pointer`}>
          Start Playing
        </button>
        <button type="button" onClick={() => onNavigate('how-to-play')} className={`px-5 h-11 ${btnRadius} ws-surface border text-sm font-medium cursor-pointer`}>
          How to Play
        </button>
        <button type="button" onClick={() => onNavigate('learning')} className={`px-5 h-11 ${btnRadius} ws-surface border text-sm font-medium cursor-pointer`}>
          Learning Centre
        </button>
      </div>
    </article>
  );
}

/* ---------------- 2.2 HOW TO PLAY ---------------- */
export function HowToPlayView({ buttonStyle, boardStyle = 'tiles', onNavigate }: InfoCommonProps) {
  const btnRadius = getButtonRadiusClass(buttonStyle);
  const steps = [
    {
      num: '1',
      title: 'Choose Your Mode',
      body: 'Open Play to pick Online Multiplayer (live room codes with friends), Quick Match (automatic pairing), Offline 2-Player (pass and play on one device), Practice vs Bot, or the Daily Challenge.',
    },
    {
      num: '2',
      title: 'Create or Join a Room (Online)',
      body: 'To play online, sign in with Google, pick your language, word length (3–7 letters), and optional turn timer (Untimed, 15s, 30s, 45s, 60s, 2m, or 5m). Share the room code or invite link with a friend. Both players tap Ready to start.',
    },
    {
      num: '3',
      title: 'Enter Names & Pick a Starting Word (Offline)',
      body: 'In Offline 2-Player mode, type Player 1 and Player 2 names, choose a language, word length, and timer, then keep the random starting word or type your own valid word.',
    },
    {
      num: '4',
      title: 'Replace Exactly One Letter',
      body: 'On your turn, type a valid English word (or matching game language word) that keeps the exact same length and changes only ONE letter position from the current word.',
    },
    {
      num: '5',
      title: 'Submit & Watch Live Validation',
      body: 'Tap Submit Word (or Enter). Word Switch trims spaces, ignores letter case, checks length, verifies exactly one letter changed, ensures the word has not been used before, and checks the built-in dictionary.',
    },
    {
      num: '6',
      title: 'Use "I’m Stuck" Challenges',
      body: 'If you truly cannot spot a valid unused word, tap I’m Stuck. Your opponent gets one chance to prove a valid word exists: if they prove one, they win! If neither player can find one (or they give up / run out of challenge time), the match ends in a draw.',
    },
  ];

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <header className="space-y-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold ws-accent-text">
          <Play className="w-4 h-4" />
          <span>HOW TO PLAY</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-display font-extrabold tracking-tight">
          Learn Word Switch in Two Minutes
        </h1>
        <p className="text-sm sm:text-base ws-muted leading-relaxed">
          One simple rule drives every match: change one letter, keep the same length, make a real word, and never repeat.
        </p>
      </header>

      {/* Visual Walkthrough Example */}
      <section className="ws-surface border rounded-2xl p-6 space-y-5">
        <h2 className="text-lg font-display font-bold">Visual Example: A Three-Turn Chain</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
          <div className="ws-surface-2 rounded-xl p-4 space-y-2.5">
            <div className="text-xs ws-muted font-semibold">Starting Word</div>
            <WordTiles word="FOOD" size="md" boardStyle={boardStyle} />
            <div className="text-xs ws-muted">4 letters</div>
          </div>
          <div className="ws-surface-2 rounded-xl p-4 space-y-2.5">
            <div className="text-xs ws-accent-text font-semibold">Turn 1: F → G</div>
            <WordTiles word="GOOD" highlightIndex={0} size="md" boardStyle={boardStyle} />
            <div className="text-xs ws-muted">1 letter changed ✓</div>
          </div>
          <div className="ws-surface-2 rounded-xl p-4 space-y-2.5">
            <div className="text-xs ws-accent-text font-semibold">Turn 2: O → A</div>
            <WordTiles word="GOAD" highlightIndex={2} size="md" boardStyle={boardStyle} />
            <div className="text-xs ws-muted">1 letter changed ✓</div>
          </div>
        </div>
        <p className="text-xs ws-muted text-center">
          Invalid example: <span className="font-mono-num text-[var(--ws-danger)]">FOOD → FADE</span> changes three letters at once, and <span className="font-mono-num text-[var(--ws-danger)]">FOOD → FOODS</span> changes the word length.
        </p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {steps.map((s) => (
          <section key={s.num} className="ws-surface border rounded-2xl p-5 space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg ws-accent-bg font-mono-num font-bold text-xs flex items-center justify-center shrink-0">
                {s.num}
              </span>
              <h2 className="text-base font-display font-bold">{s.title}</h2>
            </div>
            <p className="text-sm ws-muted leading-relaxed">{s.body}</p>
          </section>
        ))}
      </div>

      <AdSlot slotId="AD_CONTENT" />

      <section className="ws-surface border rounded-2xl p-6 space-y-3">
        <h2 className="text-lg font-display font-bold">How to Win or Draw</h2>
        <ul className="space-y-2 text-sm ws-muted list-disc list-inside leading-relaxed">
          <li><strong>Win by Proof:</strong> If your opponent declares I’m Stuck and you submit a valid unused word, you win immediately.</li>
          <li><strong>Win by Timeout:</strong> In timed matches, if your opponent&rsquo;s turn timer reaches 0 before they submit a valid word, play stops immediately and you win.</li>
          <li><strong>Win by Resignation or Disconnect:</strong> If an opponent resigns or drops out past the grace period in a WebSocket match, you win.</li>
          <li><strong>Draw:</strong> If a player declares I’m Stuck and the opponent gives up (or cannot prove a valid word before the challenge timer expires), the match ends in a draw.</li>
        </ul>
      </section>

      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => onNavigate('modes')} className={`px-5 h-11 ${btnRadius} ws-accent-bg text-sm font-semibold cursor-pointer`}>
          Play a Match Now
        </button>
        <button type="button" onClick={() => onNavigate('rules')} className={`px-5 h-11 ${btnRadius} ws-surface border text-sm font-medium cursor-pointer`}>
          Read Full Rulebook
        </button>
      </div>
    </article>
  );
}

/* ---------------- 2.3 COMPLETE GAME RULEBOOK ---------------- */
export function RulesView({ buttonStyle, onNavigate }: InfoCommonProps) {
  const btnRadius = getButtonRadiusClass(buttonStyle);
  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <header className="space-y-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold ws-accent-text">
          <BookOpen className="w-4 h-4" />
          <span>GAME RULEBOOK</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-display font-extrabold tracking-tight">
          Official Word Switch Rules
        </h1>
        <p className="text-sm sm:text-base ws-muted leading-relaxed">
          These rules reflect the exact validation, challenge, and timer mechanics enforced by Word Switch across offline and online play.
        </p>
      </header>

      <section className="ws-surface border rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-display font-bold">1. Core Turn Rules</h2>
        <ul className="space-y-2.5 text-sm ws-muted list-disc list-inside leading-relaxed">
          <li><strong>Single-Letter Substitution:</strong> Each move must change <em>exactly one</em> letter position in the current word. Zero changes or two or more changes are rejected.</li>
          <li><strong>Fixed Word Length:</strong> Submitted words must have the exact same character length as the current word (3 to 7 letters depending on the selected match setting and language).</li>
          <li><strong>Turn Order:</strong> Players strictly alternate turns. In online multiplayer, you cannot submit a word during your opponent&rsquo;s turn.</li>
          <li><strong>No Repeated Words:</strong> The starting word and every accepted move are locked in Word History for the duration of the match. Repeating any used word is rejected.</li>
          <li><strong>Clean Input Normalization:</strong> Leading and trailing spaces are trimmed automatically and uppercase/lowercase differences are ignored. Numbers, symbols, and internal spaces are rejected.</li>
        </ul>
      </section>

      <section className="ws-surface border rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-display font-bold">2. Dictionary &amp; Word Validation</h2>
        <ul className="space-y-2.5 text-sm ws-muted list-disc list-inside leading-relaxed">
          <li><strong>Built-In Offline Dictionary:</strong> English matches validate against a curated 28,351-word English SCOWL dataset covering common nouns, verbs, adjectives, adverbs, standard plurals, and everyday verb forms across major spelling variants (3–7 letters).</li>
          <li><strong>Multilingual Support:</strong> Word Switch also provides word lists for Luganda, Swahili, French, Spanish, German, Portuguese, Arabic, Italian, and Dutch.</li>
          <li><strong>Consistent Validation:</strong> Both local/offline matches and online multiplayer rooms validate using the same core word engine rules.</li>
          <li><strong>No In-Match Hints or Definitions:</strong> To keep competitive matches fair and focused, Hints and the in-match Define button are disabled during active gameplay. Use the standalone Dictionary hub before or after a match to study words.</li>
        </ul>
      </section>

      <section className="ws-surface border rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-[var(--ws-warning)]" />
          <h2 className="text-lg font-display font-bold">3. The &ldquo;I&rsquo;m Stuck&rdquo; Challenge System</h2>
        </div>
        <ul className="space-y-2.5 text-sm ws-muted list-disc list-inside leading-relaxed">
          <li><strong>Declaring Stuck:</strong> During your active turn (before the timer expires), you may press <strong>I&rsquo;m Stuck</strong> if you believe no unused valid word can be formed from the current word.</li>
          <li><strong>Challenge Response:</strong> The opposing player becomes the responder and must submit one valid, unused, one-letter substitution word for the target word.</li>
          <li><strong>Challenge Proven (Win):</strong> If the responder submits a valid proof word before the challenge timer ends, the responder immediately wins the match.</li>
          <li><strong>Challenge Unproven (Draw):</strong> If the responder clicks <em>Give Up (Draw)</em> or fails to submit a valid proof word before the challenge timer expires (matching the room&rsquo;s timer or 45 seconds in untimed online rooms), the match ends in a draw.</li>
          <li><strong>Practice Mode Bot Rule:</strong> When you declare I&rsquo;m Stuck against the computer bot, the bot immediately checks for a valid unused word—if one exists, the bot proves it and wins; otherwise the match ends in a draw.</li>
        </ul>
      </section>

      <section className="ws-surface border border-[var(--ws-accent)]/40 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 ws-accent-text" />
          <h2 className="text-lg font-display font-bold">4. Timed Matches &amp; Timer Expiration</h2>
        </div>
        <ul className="space-y-2.5 text-sm ws-muted list-disc list-inside leading-relaxed">
          <li><strong>Available Durations:</strong> Players may choose <strong>Untimed</strong>, <strong>15 seconds</strong>, <strong>30 seconds</strong>, <strong>45 seconds</strong>, <strong>60 seconds</strong>, <strong>2 minutes</strong>, or <strong>5 minutes</strong> per turn.</li>
          <li><strong>Shared Turn Deadline:</strong> Every valid move starts a fresh authoritative turn deadline synced across devices in online matches (and preserved across tab switches and page refreshes).</li>
          <li><strong>When the Timer Reaches Zero:</strong> Play stops immediately, the word input and action buttons are locked, a <strong>TIME&rsquo;S UP</strong> notice is shown, and no late words or I&rsquo;m Stuck declarations are accepted.</li>
          <li><strong>Timeout Winner:</strong> On a regular timed turn, the player who failed to answer before time ran out <strong>loses</strong>, and the opposing player <strong>wins</strong>. (In Practice mode against the bot or in Offline 2-Player mode, the waiting player wins.)</li>
        </ul>
      </section>

      <AdSlot slotId="AD_CONTENT" />

      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => onNavigate('how-to-play')} className={`px-5 h-11 ${btnRadius} ws-surface border text-sm font-medium cursor-pointer`}>
          How to Play Guide
        </button>
        <button type="button" onClick={() => onNavigate('help-centre')} className={`px-5 h-11 ${btnRadius} ws-surface border text-sm font-medium cursor-pointer`}>
          Help &amp; FAQ
        </button>
        <button type="button" onClick={() => onNavigate('modes')} className={`px-5 h-11 ${btnRadius} ws-accent-bg text-sm font-semibold cursor-pointer`}>
          Play Word Switch
        </button>
      </div>
    </article>
  );
}

/* ---------------- 2.4 HELP & SUPPORT CENTRE ---------------- */
const FAQ_ITEMS = [
  {
    q: 'Why can’t I join or create an online multiplayer room?',
    cat: 'Online Multiplayer',
    a: 'Online rooms use Firebase Authentication and Cloud Firestore so matches sync reliably across phones, tablets, and GitHub Pages. Make sure you are signed in with Google, have an active internet connection, and that your browser allows pop-ups for sign-in.',
  },
  {
    q: 'My friend’s room code says "not found" or "already full". What should I check?',
    cat: 'Room Codes',
    a: 'Double-check that every letter/number matches (room codes are 4–8 characters, uppercase). Confirm the host created the room first and hasn’t left it, and remember each room holds exactly two players.',
  },
  {
    q: 'Why was my legitimate English word rejected?',
    cat: 'Dictionary Validation',
    a: 'Check three things first: (1) did you change exactly one letter, (2) is the length identical to the current word, and (3) was it already used earlier in the match? Word Switch uses a 28,351-word English SCOWL dataset (3–7 letters). Proper nouns, brand names, slang, and rare technical terms may not be included.',
  },
  {
    q: 'What happens when the match timer hits zero?',
    cat: 'Timer',
    a: 'Play stops immediately, inputs are disabled, and a TIME’S UP message appears. The player whose turn expired loses and the other player wins. In a timed stuck-player challenge, failing to prove a word in time ends the match in a draw. Switching tabs or refreshing does not extend a live timer.',
  },
  {
    q: 'Does offline mode still work without Wi-Fi or mobile data?',
    cat: 'Offline Mode',
    a: 'Yes! Once Word Switch has been loaded in your browser (or installed to your home screen), Offline 2-Player mode, Practice vs Bot, themes, and the English dictionary work fully offline.',
  },
  {
    q: 'Why do I see an old version of the game after an update?',
    cat: 'Game Loading',
    a: 'Word Switch caches assets for offline play. Hard-refresh the page (or close and reopen the installed app twice) so your browser activates the newest service worker cache.',
  },
  {
    q: 'Why aren’t Google Sign-In pop-ups working on my domain?',
    cat: 'Account',
    a: 'Firebase Authentication only permits sign-in from authorized domains configured in the Firebase Console. Also ensure private browsing or third-party ad blockers aren’t blocking the Google OAuth pop-up window.',
  },
  {
    q: 'How do I report a bug, cheating, or inappropriate username?',
    cat: 'Reporting Bugs',
    a: 'You can report players directly from Leaderboards or Friends using the Report action, or send full bug details—including your device model and steps to reproduce—using the support form below.',
  },
];

export function HelpCentreView(props: InfoCommonProps & SupportFormProps) {
  const [query, setQuery] = useState('');
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const btnRadius = getButtonRadiusClass(props.buttonStyle);

  const filteredFaq = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return FAQ_ITEMS;
    return FAQ_ITEMS.filter(
      (item) =>
        item.q.toLowerCase().includes(q) ||
        item.a.toLowerCase().includes(q) ||
        item.cat.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <header className="space-y-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold ws-accent-text">
          <HelpCircle className="w-4 h-4" />
          <span>HELP &amp; SUPPORT CENTRE</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-display font-extrabold tracking-tight">
          How Can We Help?
        </h1>
        <p className="text-sm sm:text-base ws-muted leading-relaxed">
          Search troubleshooting guides for multiplayer, room codes, dictionary validation, timers, and offline play—or send a support request below.
        </p>
      </header>

      <label className="relative block max-w-lg">
        <Search className="w-4 h-4 ws-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search FAQ (e.g. timer, room code, dictionary, offline)..."
          aria-label="Search frequently asked questions"
          className={`w-full h-11 pl-10 pr-4 ${btnRadius} ws-surface border border-[var(--ws-border-subtle)] text-sm focus:border-[var(--ws-accent)] focus:outline-none`}
        />
      </label>

      <section className="space-y-2.5" aria-label="Frequently asked questions">
        <h2 className="text-lg font-display font-bold">Frequently Asked Questions</h2>
        {filteredFaq.length === 0 ? (
          <div className="ws-surface border rounded-xl p-6 text-sm ws-muted">
            No FAQ entries match &ldquo;{query}&rdquo;. Try sending your question through the support form below.
          </div>
        ) : (
          filteredFaq.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q} className="ws-surface border rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="space-y-0.5 min-w-0">
                    <span className="text-[11px] ws-accent-text font-semibold block">{item.cat}</span>
                    <span className="text-sm sm:text-base font-semibold block">{item.q}</span>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 ws-muted shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 ws-muted shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-xs sm:text-sm ws-muted leading-relaxed border-t border-[var(--ws-border-subtle)] pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })
        )}
      </section>

      <AdSlot slotId="AD_CONTENT" />

      <section className="ws-surface border rounded-2xl p-6 space-y-3">
        <h2 className="text-lg font-display font-bold">Quick Troubleshooting Checklist</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm ws-muted">
          <div className="ws-surface-2 rounded-xl p-3.5">
            <strong className="text-[var(--ws-text)] block mb-1">Online sync lag</strong>
            Switch between Wi-Fi and mobile data, then re-open the same room code to reconnect cleanly.
          </div>
          <div className="ws-surface-2 rounded-xl p-3.5">
            <strong className="text-[var(--ws-text)] block mb-1">Theme or avatar glitch</strong>
            Open Themes or Profile Settings, re-select your theme/avatar, and refresh the page to confirm persistence.
          </div>
          <div className="ws-surface-2 rounded-xl p-3.5">
            <strong className="text-[var(--ws-text)] block mb-1">Blank screen on load</strong>
            Clear site cache for the app URL and reload so the newest app bundle activates cleanly.
          </div>
          <div className="ws-surface-2 rounded-xl p-3.5">
            <strong className="text-[var(--ws-text)] block mb-1">Timer expired unexpectedly</strong>
            Remember timers run on wall-clock deadlines—leaving the browser tab in the background does not pause your turn.
          </div>
        </div>
      </section>

      <SupportRequestForm
        buttonStyle={props.buttonStyle}
        isSignedIn={props.isSignedIn}
        defaultEmail={props.defaultEmail}
        defaultName={props.defaultName}
        onSignInPrompt={props.onSignInPrompt}
        onSubmitSupport={props.onSubmitSupport}
      />

      <div className="flex flex-wrap gap-3 text-xs ws-muted">
        <button type="button" onClick={() => props.onNavigate('rules')} className="hover:text-[var(--ws-text)] underline cursor-pointer">
          Game Rulebook
        </button>
        <button type="button" onClick={() => props.onNavigate('privacy')} className="hover:text-[var(--ws-text)] underline cursor-pointer">
          Privacy Policy
        </button>
        <button type="button" onClick={() => props.onNavigate('contact')} className="hover:text-[var(--ws-text)] underline cursor-pointer">
          Contact Us
        </button>
      </div>
    </div>
  );
}

/* ---------------- 2.5 PRIVACY POLICY ---------------- */
export function PrivacyPolicyView({ onNavigate }: Pick<InfoCommonProps, 'onNavigate'>) {
  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <header className="space-y-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold ws-accent-text">
          <Shield className="w-4 h-4" />
          <span>PRIVACY POLICY</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-display font-extrabold tracking-tight">Privacy Policy</h1>
        <p className="text-xs ws-muted font-mono-num">Last updated: {LAST_UPDATED}</p>
      </header>

      <div className="ws-surface border rounded-2xl p-6 space-y-5 text-sm ws-muted leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-display font-bold text-[var(--ws-text)]">1. Information We Collect</h2>
          <p>
            Word Switch is designed to work in Guest Mode (stored locally on your device) and with optional Google Sign-In for online multiplayer, rankings, and cloud sync. Depending on how you use the app, we may process:
          </p>
          <ul className="list-disc list-inside space-y-1">
            <li>Account details from Google Sign-In via Firebase Authentication (user ID, display name, email address, verification status).</li>
            <li>Public player profile data (chosen username, avatar ID, optional country, theme preference, rating, wins/losses/draws, XP, level, and word totals).</li>
            <li>Gameplay records (rooms, room codes, turn moves, used words, match outcomes, emoji reactions, saved vocabulary words, daily challenge entries, and tournament participation).</li>
            <li>Moderation and support messages submitted voluntarily via the Report or Support forms.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-display font-bold text-[var(--ws-text)]">2. Firebase Services</h2>
          <p>
            Word Switch uses <strong>Firebase Authentication</strong> (Google Sign-In; anonymous authentication is not enabled) and <strong>Cloud Firestore</strong> for online multiplayer rooms, profiles, leaderboards, friends, tournaments, and match history. Data is protected by Firebase security rules so private user settings and email data are restricted to the account owner and site administrator.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-display font-bold text-[var(--ws-text)]">3. Cookies &amp; Local Storage</h2>
          <p>
            Word Switch uses browser <strong>localStorage</strong> and service worker caching so your theme, avatar, preferences, offline match history, guest identifier, and active local match timer state persist smoothly across refreshes and offline play.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-display font-bold text-[var(--ws-text)]">4. Future Advertising &amp; Third-Party Services</h2>
          <p>
            Word Switch currently does <strong>not</strong> load third-party advertising scripts or serve behavioral ads. If advertising (such as Google AdSense) is introduced in the future, Google and third-party vendors may use cookies or similar technologies to serve ads based on prior visits to this or other websites. Visitors will be able to manage personalized ad preferences via Google&rsquo;s Ad Settings and relevant browser privacy controls. This policy will be updated before any advertising scripts are activated.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-display font-bold text-[var(--ws-text)]">5. Data Retention, Security &amp; Sharing</h2>
          <p>
            We do not sell personal information to third parties. Data is retained only as long as necessary to run your account, online rooms, leaderboards, and support requests. Standard transport encryption (HTTPS) and Firestore security rules help protect stored records, though no online platform can guarantee absolute security.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-display font-bold text-[var(--ws-text)]">6. Your Rights &amp; Deleting Your Data</h2>
          <p>
            You may update your username, avatar, theme, and privacy visibility settings inside Profile Settings at any time. You can also delete your account data directly from Settings → Delete Account, which removes your Firestore user/profile documents and clears local device storage.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-display font-bold text-[var(--ws-text)]">7. Children&rsquo;s Privacy</h2>
          <p>
            Word Switch is an educational, family-friendly word game. We do not knowingly collect personal contact information from children under 13 without parental consent. Guests can enjoy offline and practice modes without creating an account. If a parent or guardian believes a child has submitted personal data, please request removal via the Contact page.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-display font-bold text-[var(--ws-text)]">8. Privacy Contact Information</h2>
          <p>
            Word Switch is operated by its independent publisher. For privacy inquiries, data deletion requests, or questions about this policy, email{' '}
            <a href={`mailto:${SUPPORT_EMAIL}`} className="ws-accent-text underline">
              {SUPPORT_EMAIL}
            </a>{' '}
            or send a message through the{' '}
            <button type="button" onClick={() => onNavigate('contact')} className="ws-accent-text underline cursor-pointer">
              Contact Us
            </button>{' '}
            page.
          </p>
        </section>
      </div>
    </article>
  );
}

/* ---------------- 2.6 TERMS & CONDITIONS ---------------- */
export function TermsView({ onNavigate }: Pick<InfoCommonProps, 'onNavigate'>) {
  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <header className="space-y-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold ws-accent-text">
          <FileText className="w-4 h-4" />
          <span>TERMS &amp; CONDITIONS</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-display font-extrabold tracking-tight">Terms and Conditions</h1>
        <p className="text-xs ws-muted font-mono-num">Last updated: {LAST_UPDATED}</p>
      </header>

      <div className="ws-surface border rounded-2xl p-6 space-y-5 text-sm ws-muted leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-display font-bold text-[var(--ws-text)]">1. Acceptance of Terms</h2>
          <p>
            By accessing or playing Word Switch, you agree to abide by these Terms and Conditions and all applicable local laws. If you do not agree, please discontinue use of the service.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-base font-display font-bold text-[var(--ws-text)]">2. Acceptable Use &amp; Fair Play</h2>
          <p>
            Players agree to treat opponents respectfully, choose appropriate usernames, and play fairly without exploiting bugs, automating submissions, spamming room codes, or attempting to bypass word validation or turn timers.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-base font-display font-bold text-[var(--ws-text)]">3. Accounts &amp; Multiplayer Rooms</h2>
          <p>
            You are responsible for activity under your signed-in Google account and any private room codes you share publicly. We reserve the right to close stale rooms, remove abusive content, or restrict accounts that violate fair-play standards.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-base font-display font-bold text-[var(--ws-text)]">4. Intellectual Property</h2>
          <p>
            Word Switch&rsquo;s branding, visual design, educational Learning Centre articles, interface code, and custom assets remain the property of their respective publisher/creator. Third-party open-source libraries and dictionary datasets remain subject to their own applicable licenses.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-base font-display font-bold text-[var(--ws-text)]">5. Service Availability &amp; Changes</h2>
          <p>
            Word Switch is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis. Features, dictionary entries, multiplayer servers, and third-party services (including Firebase and hosting providers) may occasionally experience maintenance, updates, or temporary interruptions.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-base font-display font-bold text-[var(--ws-text)]">6. Limitation of Liability</h2>
          <p>
            To the fullest extent permitted by law, Word Switch and its operators are not liable for indirect, incidental, or consequential losses resulting from service downtime, lost match streaks, dictionary omissions, or third-party outages.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-base font-display font-bold text-[var(--ws-text)]">7. Updates &amp; Contact</h2>
          <p>
            These terms may be updated as new features or advertising integrations are introduced. Continued use after updates signifies acceptance. For questions about these Terms and Conditions, email{' '}
            <a href={`mailto:${SUPPORT_EMAIL}`} className="ws-accent-text underline">
              {SUPPORT_EMAIL}
            </a>{' '}
            or visit the{' '}
            <button type="button" onClick={() => onNavigate('contact')} className="ws-accent-text underline cursor-pointer">
              Contact Us
            </button>{' '}
            page.
          </p>
        </section>
      </div>
    </article>
  );
}

/* ---------------- 2.7 DISCLAIMER ---------------- */
export function DisclaimerView({ onNavigate }: Pick<InfoCommonProps, 'onNavigate'>) {
  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <header className="space-y-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold ws-accent-text">
          <Scale className="w-4 h-4" />
          <span>DISCLAIMER</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-display font-extrabold tracking-tight">Disclaimer</h1>
        <p className="text-xs ws-muted font-mono-num">Last updated: {LAST_UPDATED}</p>
      </header>

      <div className="ws-surface border rounded-2xl p-6 space-y-5 text-sm ws-muted leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-display font-bold text-[var(--ws-text)]">Educational &amp; Entertainment Purpose</h2>
          <p>
            Word Switch and all Learning Centre articles are provided for educational enrichment and entertainment only. They are not a substitute for formal academic instruction, certified language testing, or professional advice. We do not guarantee specific exam results or language-learning outcomes.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-base font-display font-bold text-[var(--ws-text)]">Dictionary &amp; Validation Limitations</h2>
          <p>
            No automated word list captures every dialect, neologism, or specialized term in a living language. While Word Switch validates English moves against a broad 28,351-word SCOWL dataset (and curated lists for nine additional languages), occasional omissions or regional spelling differences may occur.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-base font-display font-bold text-[var(--ws-text)]">Connectivity &amp; Third-Party Services</h2>
          <p>
            Online multiplayer relies on your internet connection and third-party cloud infrastructure (such as Firebase and GitHub Pages). Temporary latency, device clock differences, browser background throttling, or external service outages may affect live matches.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-base font-display font-bold text-[var(--ws-text)]">Feedback Welcome</h2>
          <p>
            If you spot an error in an article or think a common word is missing from the dictionary, please let us know via the{' '}
            <button type="button" onClick={() => onNavigate('contact')} className="ws-accent-text underline cursor-pointer">
              Contact Us
            </button>{' '}
            page.
          </p>
        </section>
      </div>
    </article>
  );
}

/* ---------------- 2.8 CONTACT US ---------------- */
export function ContactView(props: InfoCommonProps & SupportFormProps) {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <header className="space-y-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold ws-accent-text">
          <Mail className="w-4 h-4" />
          <span>CONTACT US</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-display font-extrabold tracking-tight">
          Get in Touch With Word Switch
        </h1>
        <p className="text-sm sm:text-base ws-muted leading-relaxed">
          Have a bug report, missing word suggestion, privacy request, or feedback? Reach out using the form below.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm">
        <div className="ws-surface border rounded-2xl p-5 space-y-1.5">
          <div className="font-display font-bold text-[var(--ws-text)]">Support Email</div>
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="ws-accent-text underline break-all font-medium block"
          >
            {SUPPORT_EMAIL}
          </a>
          <p className="text-xs ws-muted">Direct email for support, feedback, and privacy requests.</p>
        </div>
        <div className="ws-surface border rounded-2xl p-5 space-y-1.5">
          <div className="font-display font-bold text-[var(--ws-text)]">Bug &amp; Word Reports</div>
          <p className="ws-muted">
            Include your device type (Android, iPhone, desktop), game mode, and the exact word or room code if applicable.
          </p>
        </div>
        <div className="ws-surface border rounded-2xl p-5 space-y-1.5">
          <div className="font-display font-bold text-[var(--ws-text)]">General Response Window</div>
          <p className="ws-muted">
            Messages saved to the moderation queue are reviewed periodically by the site administrator.
          </p>
        </div>
      </div>

      <SupportRequestForm
        buttonStyle={props.buttonStyle}
        isSignedIn={props.isSignedIn}
        defaultEmail={props.defaultEmail}
        defaultName={props.defaultName}
        onSignInPrompt={props.onSignInPrompt}
        onSubmitSupport={props.onSubmitSupport}
        heading="Send a Message"
        intro="Use this form for general inquiries, bug reports, feedback, or privacy requests."
      />
    </div>
  );
}
