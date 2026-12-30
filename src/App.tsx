import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  Award,
  Bell,
  BookOpen,
  Calendar,
  ChevronDown,
  Flame,
  HelpCircle,
  Home,
  Menu,
  Moon,
  Palette,
  Play,
  Settings,
  Sun,
  Swords,
  Trophy,
  User as UserIcon,
  Users,
  Wifi,
  X,
} from 'lucide-react';
import type {
  AchievementState,
  ActiveGameSession,
  BotDifficulty,
  DailyEntry,
  FriendListItem,
  FriendshipRecord,
  LanguageCode,
  MatchSummary,
  NotificationRecord,
  PublicProfile,
  RoomState,
  SavedWordItem,
  ScreenId,
  ThemeId,
  TournamentRecord,
  UserPreferences,
  WordEntry,
} from './shared/types.ts';
import {
  getDailyChallenge,
  getLanguageMeta,
  getWordEntry,
  LANGUAGE_LIST,
  normalizeWord,
  pickBotMove,
  pickStartingWord,
  validateMove,
} from './shared/wordEngine.ts';
import { applyThemeToDom, AVATAR_TIERS, GENERATED_ASSETS, getAvatarOption, getTheme, isAvatarUnlocked } from './lib/themes.ts';
import { getUiStrings } from './lib/i18n.ts';
import { soundFx } from './lib/sound.ts';
import { ACHIEVEMENTS, evaluateAchievements, levelFromXp } from './lib/achievements.ts';
import { gameSocket } from './lib/wsClient.ts';
import {
  cancelFirestoreMatchmaking,
  createFirestoreRoom,
  declareFirestoreStuck,
  expireFirestoreChallenge,
  expireFirestoreTurn,
  giveUpFirestoreChallenge,
  joinFirestoreMatchmaking,
  joinFirestoreRoom,
  leaveFirestoreRoom,
  rematchFirestoreRoom,
  resignFirestoreRoom,
  submitFirestoreMove,
  submitFirestoreProof,
  subscribeFirestoreRoom,
  toggleFirestoreReady,
  type FirestoreRoomDoc,
} from './lib/onlineRooms.ts';
import {
  addFriendInstantRemote,
  ADMIN_EMAIL,
  auth,
  createTournamentRemote,
  deleteAccountRemote,
  deleteAllUserFriendshipsRemote,
  deleteVocabWordRemote,
  ensureUserDocuments,
  formatAuthError,
  joinTournamentRemote,
  loadDailyLeaderboardRemote,
  loadFriendProfilesRemote,
  loadLeaderboardRemote,
  loadMatchesRemote,
  loadTournamentsRemote,
  removeFriendRemote,
  saveDailyEntryRemote,
  saveMatchRemote,
  saveVocabWordRemote,
  setPresenceRemote,
  signInWithGooglePopup,
  signOutAccount,
  submitReportRemote,
  submitSupportMessageRemote,
  subscribeFriendshipsRemote,
  testConnection,
  timestampToMs,
  updatePublicProfileRemote,
  updateUserPrefsRemote,
} from './lib/firebase.ts';
import { Avatar, ErrorBoundary, getButtonRadiusClass, Modal, ToastItem, WordTiles } from './components/ui/Primitives.tsx';
import { GameplayView } from './components/GameplayView.tsx';
import { MatchmakingView, OfflineSetupView, OnlineLobbyView, PracticeSetupView } from './components/OnlineViews.tsx';
import { DailyChallengeView, FriendsView, LeaderboardsView, TournamentsView } from './components/CommunityViews.tsx';
import { AchievementsView, DictionaryView, ProfileSettingsView, ThemesView } from './components/LearningAndCustomization.tsx';
import { LearningCentreView } from './components/LearningCentreView.tsx';
import {
  AboutView,
  ContactView,
  DisclaimerView,
  HelpCentreView,
  HowToPlayView,
  PrivacyPolicyView,
  RulesView,
  TermsView,
} from './components/InfoCentreViews.tsx';
import { AdSlot } from './components/AdSlot.tsx';
import type { LearningArticle } from './data/learningArticles.ts';
import { PWAInstallButton } from './components/PWAInstallButton.tsx';

const STORAGE_KEY = 'word_switch_local_state_v1';
const LOCAL_SESSION_KEY = 'ws_active_local_session_v1';
const CANONICAL_BASE = 'https://projectict81-star.github.io/WORD-SWITCH/';

const PAGE_META: Partial<Record<ScreenId, { title: string; description: string }>> = {
  dashboard: {
    title: 'WORD SWITCH — Change a Letter. Create a Word.',
    description: 'Change a letter to create a valid word of the same length. Challenge friends online, pass and play offline, and explore vocabulary guides.',
  },
  modes: {
    title: 'Play Word Switch — Game Modes',
    description: 'Choose Online Multiplayer, Quick Match, Offline 2-Player, Practice vs Bot, Daily Challenge, or Tournaments.',
  },
  about: {
    title: 'About Word Switch — Mission & Features',
    description: 'Learn what Word Switch is, its educational purpose, how online and offline modes work, and our vision for collaborative word play.',
  },
  'how-to-play': {
    title: 'How to Play Word Switch — Step-by-Step Guide',
    description: 'Learn how to create a room, enter names, replace exactly one letter, submit valid words, and win or draw Word Switch matches.',
  },
  rules: {
    title: 'Official Game Rulebook — Word Switch',
    description: 'Complete Word Switch rules covering single-letter swaps, dictionary validation, no repeats, I’m Stuck challenges, and match timers.',
  },
  'help-centre': {
    title: 'Help & Support Centre — Word Switch',
    description: 'Search Word Switch FAQs for multiplayer, room codes, dictionary validation, timers, and offline play, or send a support request.',
  },
  help: {
    title: 'Help & Support Centre — Word Switch',
    description: 'Search Word Switch FAQs for multiplayer, room codes, dictionary validation, timers, and offline play, or send a support request.',
  },
  learning: {
    title: 'Learning Centre — Vocabulary, Spelling & Word Puzzles | Word Switch',
    description: 'Explore 12 original educational articles on vocabulary building, English spelling, word formation, grammar, puzzles, and brain training.',
  },
  privacy: {
    title: 'Privacy Policy — Word Switch',
    description: 'Read how Word Switch handles Firebase Authentication, Cloud Firestore gameplay data, local storage, cookies, and future advertising.',
  },
  terms: {
    title: 'Terms & Conditions — Word Switch',
    description: 'Review acceptable use, fair play standards, account responsibilities, intellectual property, and service terms for Word Switch.',
  },
  disclaimer: {
    title: 'Disclaimer — Word Switch',
    description: 'Important notes about educational purpose, dictionary dataset limits, internet dependency, and third-party services in Word Switch.',
  },
  contact: {
    title: 'Contact Us — Word Switch',
    description: 'Contact Word Switch with bug reports, missing word suggestions, privacy requests, or general feedback.',
  },
  dictionary: {
    title: 'Dictionary Hub — Word Switch',
    description: 'Browse words across 10 languages and build your personal vocabulary list in the Word Switch Dictionary.',
  },
  daily: {
    title: 'Daily Challenge — Word Switch',
    description: 'Play today’s shared Word Switch chain challenge and keep your daily streak alive.',
  },
  leaderboards: {
    title: 'Leaderboards & Rankings — Word Switch',
    description: 'View top players, daily challenge leaders, and tournament standings in Word Switch.',
  },
  themes: {
    title: 'Themes & Customization — Word Switch',
    description: 'Customize Word Switch with 10 responsive color themes, board styles, button shapes, and avatars.',
  },
};

const VALID_URL_SCREENS = new Set<ScreenId>([
  'dashboard',
  'modes',
  'offline-setup',
  'online-lobby',
  'matchmaking',
  'practice-setup',
  'daily',
  'tournaments',
  'leaderboards',
  'friends',
  'dictionary',
  'achievements',
  'themes',
  'profile',
  'settings',
  'help',
  'about',
  'how-to-play',
  'rules',
  'help-centre',
  'privacy',
  'terms',
  'disclaimer',
  'contact',
  'learning',
]);

function loadSavedLocalSession(): ActiveGameSession | null {
  try {
    const raw = localStorage.getItem(LOCAL_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ActiveGameSession;
    if (!parsed || parsed.mode === 'online' || parsed.mode === 'quick') return null;
    if (!parsed.currentWord || !Array.isArray(parsed.players) || parsed.players.length !== 2) return null;
    return parsed;
  } catch {
    return null;
  }
}

const DEFAULT_PREFS: UserPreferences = {
  uiLanguage: 'en',
  gameLanguage: 'en',
  soundEnabled: true,
  soundVolume: 0.6,
  animationsEnabled: true,
  reducedMotion: false,
  notificationsEnabled: true,
  buttonStyle: 'rounded',
  boardStyle: 'tiles',
  blockedIds: [],
  friendIds: [],
};

function makeGuestId(): string {
  const existing = localStorage.getItem('word_switch_guest_id');
  if (existing) return existing;
  const created = `guest_${Math.random().toString(36).slice(2, 10)}`;
  localStorage.setItem('word_switch_guest_id', created);
  return created;
}

function makeDefaultProfile(uid: string): PublicProfile {
  return {
    uid,
    username: 'Word Player',
    avatarId: 'emerald-fox',
    country: '',
    preferredLanguage: 'en',
    themeId: 'classic-neon',
    rating: 1200,
    wins: 0,
    losses: 0,
    draws: 0,
    totalWords: 0,
    currentStreak: 0,
    highestStreak: 0,
    favoriteMode: 'practice',
    xp: 0,
    level: 1,
    showCountry: true,
    showStats: true,
  };
}

interface LocalPersist {
  profile: PublicProfile;
  prefs: UserPreferences;
  savedWords: SavedWordItem[];
  matches: MatchSummary[];
  achievements: AchievementState[];
  dailyStreak: number;
  dailyBest: number;
  lastDailyDate: string;
  languagesPlayed: LanguageCode[];
  tournamentsJoined: number;
  notifications: NotificationRecord[];
}

function loadLocal(): LocalPersist | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as LocalPersist;
  } catch {
    return null;
  }
}

function AppContent() {
  const savedLocal = useMemo(() => loadLocal(), []);
  const guestId = useMemo(() => makeGuestId(), []);

  const [fbUser, setFbUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [screen, setScreen] = useState<ScreenId>('dashboard');
  const [profile, setProfile] = useState<PublicProfile>(savedLocal?.profile || makeDefaultProfile(guestId));
  const [prefs, setPrefs] = useState<UserPreferences>(savedLocal?.prefs || DEFAULT_PREFS);
  const [savedWords, setSavedWords] = useState<SavedWordItem[]>(savedLocal?.savedWords || []);
  const [matches, setMatches] = useState<MatchSummary[]>(savedLocal?.matches || []);
  const [achievementStates, setAchievementStates] = useState<AchievementState[]>(savedLocal?.achievements || []);
  const [dailyStreak, setDailyStreak] = useState<number>(savedLocal?.dailyStreak || 0);
  const [dailyBest, setDailyBest] = useState<number>(savedLocal?.dailyBest || 0);
  const [lastDailyDate, setLastDailyDate] = useState<string>(savedLocal?.lastDailyDate || '');
  const [languagesPlayed, setLanguagesPlayed] = useState<LanguageCode[]>(savedLocal?.languagesPlayed || []);
  const [tournamentsJoined, setTournamentsJoined] = useState<number>(savedLocal?.tournamentsJoined || 0);
  const [notifications, setNotifications] = useState<NotificationRecord[]>(savedLocal?.notifications || []);

  const [leaderboard, setLeaderboard] = useState<PublicProfile[]>([]);
  const [dailyLeaderboard, setDailyLeaderboard] = useState<DailyEntry[]>([]);
  const [tournaments, setTournaments] = useState<TournamentRecord[]>([]);
  const [friendships, setFriendships] = useState<FriendshipRecord[]>([]);
  const [friendProfilesMap, setFriendProfilesMap] = useState<Record<string, PublicProfile>>({});
  const [customDefs, setCustomDefs] = useState<Record<string, Partial<WordEntry>>>({});

  const [session, setSession] = useState<ActiveGameSession | null>(null);
  const [activeRoom, setActiveRoom] = useState<RoomState | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [wsStatus, setWsStatus] = useState<'connecting' | 'connected' | 'disconnected'>('disconnected');
  const [searchingMatch, setSearchingMatch] = useState(false);
  const [queueSize, setQueueSize] = useState(0);
  const [gameFeedback, setGameFeedback] = useState<{ tone: 'success' | 'error' | 'info'; message: string } | null>(null);

  const [toasts, setToasts] = useState<{ id: number; message: string; tone: 'info' | 'success' | 'error' }[]>([]);
  const [showNotifs, setShowNotifs] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [activeArticleSlug, setActiveArticleSlug] = useState<string | null>(null);
  const [activeArticleMeta, setActiveArticleMeta] = useState<LearningArticle | null>(null);
  const [reportTarget, setReportTarget] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState<'inappropriate_name' | 'harassment' | 'cheating' | 'spam' | 'other'>('cheating');
  const [reportDetails, setReportDetails] = useState('');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const botTimerRef = useRef<number | null>(null);
  const lastDarkThemeRef = useRef<ThemeId>(
    getTheme(profile.themeId).isLight ? 'classic-neon' : profile.themeId
  );
  const roomUnsubRef = useRef<(() => void) | null>(null);
  const matchmakingUnsubRef = useRef<(() => void) | null>(null);
  const recordedMatchIdRef = useRef<string | null>(null);
  const handledTimeoutRef = useRef<string | null>(null);
  const prevRoomRef = useRef<FirestoreRoomDoc | null>(null);
  const pendingInviteCodeRef = useRef<string | null>(null);
  const activePlayerId = fbUser?.uid || profile.uid;
  const onlineConnStatus: 'connecting' | 'connected' | 'disconnected' = isOnline
    ? 'connected'
    : 'disconnected';
  const onlineStatusLabel = !isOnline
    ? 'Offline · Check your Wi-Fi'
    : wsStatus === 'connected'
      ? 'Online · Real-time ready'
      : 'Online · Real-time ready';
  const isAdmin = Boolean(fbUser?.emailVerified && fbUser?.email === ADMIN_EMAIL);
  const strings = getUiStrings(prefs.uiLanguage);
  const uiMeta = getLanguageMeta(prefs.uiLanguage);
  const btnRadius = getButtonRadiusClass(prefs.buttonStyle);
  const [dailyLength, setDailyLength] = useState<number>(4);
  const daily = useMemo(
    () => getDailyChallenge(new Date(), prefs.gameLanguage, dailyLength),
    [prefs.gameLanguage, dailyLength]
  );
  const completedDailyToday = lastDailyDate === daily.dateKey;
  const unreadNotifs = notifications.filter((n) => !n.read).length;

  const notify = useCallback((message: string, tone: 'info' | 'success' | 'error' = 'info') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    const duration = tone === 'error' ? 9000 : 3600;
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
  }, []);

  const pushNotification = useCallback(
    (type: NotificationRecord['type'], title: string, body: string) => {
      if (!prefs.notificationsEnabled) return;
      const item: NotificationRecord = {
        id: `n_${Date.now()}_${Math.floor(Math.random() * 999)}`,
        type,
        title,
        body,
        read: false,
        createdAt: Date.now(),
      };
      setNotifications((prev) => [item, ...prev].slice(0, 30));
    },
    [prefs.notificationsEnabled]
  );

  // Sync theme, sound, direction, reduced-motion
  useEffect(() => {
    applyThemeToDom(profile.themeId);
    const theme = getTheme(profile.themeId);
    if (!theme.isLight) {
      lastDarkThemeRef.current = profile.themeId;
    }
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.vars.bg);
  }, [profile.themeId]);

  useEffect(() => {
    soundFx.enabled = prefs.soundEnabled;
    soundFx.volume = prefs.soundVolume;
    document.documentElement.dir = uiMeta.dir;
    document.documentElement.lang = prefs.uiLanguage;
    if (prefs.reducedMotion || !prefs.animationsEnabled) {
      document.documentElement.classList.add('reduced-motion');
    } else {
      document.documentElement.classList.remove('reduced-motion');
    }
  }, [prefs.soundEnabled, prefs.soundVolume, prefs.reducedMotion, prefs.animationsEnabled, uiMeta.dir, prefs.uiLanguage]);

  // Persist local state for offline-first continuity
  useEffect(() => {
    try {
      const payload: LocalPersist = {
        profile,
        prefs,
        savedWords,
        matches,
        achievements: achievementStates,
        dailyStreak,
        dailyBest,
        lastDailyDate,
        languagesPlayed,
        tournamentsJoined,
        notifications,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore quota errors
    }
  }, [profile, prefs, savedWords, matches, achievementStates, dailyStreak, dailyBest, lastDailyDate, languagesPlayed, tournamentsJoined, notifications]);

  // Firebase boot & auth observer
  useEffect(() => {
    testConnection().catch(() => {});
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFbUser(user);
      setAuthReady(true);
      if (user) {
        try {
          const synced = await ensureUserDocuments(user, { profile, prefs });
          setProfile(synced.profile);
          setPrefs(synced.prefs);
          const remoteMatches = await loadMatchesRemote(user.uid).catch(() => []);
          if (remoteMatches.length > 0) setMatches(remoteMatches);
          setPresenceRemote(user.uid, true).catch(() => {});
        } catch (err) {
          console.error('Failed to sync profile:', err);
        }
      } else {
        setFriendships([]);
        setFriendProfilesMap({});
      }
    });
    return unsub;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Real-time mutual friendships listener (instant add/remove sync across both users & devices)
  useEffect(() => {
    const uid = fbUser?.uid;
    if (!authReady || !uid) {
      setFriendships([]);
      return;
    }
    const unsub = subscribeFriendshipsRemote(uid, (items) => {
      setFriendships(items);
    });
    return unsub;
  }, [authReady, fbUser?.uid]);

  // Fetch live public profiles for friends (avatar, rating, online status, last seen)
  const friendUidsKey = useMemo(() => {
    const myUid = fbUser?.uid;
    if (!myUid) return '';
    return friendships
      .map((f) => (f.userA === myUid ? f.userB : f.userA))
      .sort()
      .join(',');
  }, [friendships, fbUser?.uid]);

  useEffect(() => {
    if (!authReady || !fbUser?.uid || !friendUidsKey) {
      setFriendProfilesMap({});
      return;
    }
    const uids = friendUidsKey.split(',').filter(Boolean);
    let cancelled = false;
    loadFriendProfilesRemote(uids)
      .then((profiles) => {
        if (cancelled) return;
        const map: Record<string, PublicProfile> = {};
        for (const p of profiles) {
          map[p.uid] = p;
        }
        setFriendProfilesMap(map);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [authReady, fbUser?.uid, friendUidsKey]);

  // Quota-safe online/offline presence sync for signed-in user
  useEffect(() => {
    const uid = fbUser?.uid;
    if (!authReady || !uid) return;
    const markOnline = () => {
      setPresenceRemote(uid, true).catch(() => {});
    };
    const markOffline = () => {
      setPresenceRemote(uid, false).catch(() => {});
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        markOnline();
      } else {
        markOffline();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', markOffline);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', markOffline);
    };
  }, [authReady, fbUser?.uid]);

  const liveFriendIds = useMemo(() => {
    if (fbUser?.uid) {
      return friendships.map((f) => (f.userA === fbUser.uid ? f.userB : f.userA));
    }
    return [];
  }, [fbUser?.uid, friendships]);

  const friendListItems = useMemo<FriendListItem[]>(() => {
    const myUid = fbUser?.uid;
    if (!myUid) return [];
    const ONLINE_STALE_MS = 15 * 60_000;
    return friendships.map((f) => {
      const isUserA = f.userA === myUid;
      const fUid = isUserA ? f.userB : f.userA;
      const fallbackName = isUserA ? f.userBName : f.userAName;
      const fallbackAvatar = isUserA ? f.userBAvatarId : f.userAAvatarId;
      const liveProfile = friendProfilesMap[fUid] || leaderboard.find((p) => p.uid === fUid);
      const lastSeenMs = timestampToMs(liveProfile?.lastSeen);
      const online = Boolean(liveProfile?.isOnline) && (!lastSeenMs || Date.now() - lastSeenMs < ONLINE_STALE_MS);
      return {
        pairId: f.pairId,
        uid: fUid,
        username: liveProfile?.username || fallbackName || 'Player',
        avatarId: liveProfile?.avatarId || fallbackAvatar || 'emerald-fox',
        rating: liveProfile?.rating ?? 1200,
        wins: liveProfile?.wins ?? 0,
        level: liveProfile?.level ?? 1,
        isOnline: online,
        lastSeenMs,
        addedAt: f.createdAt,
      };
    });
  }, [fbUser?.uid, friendships, friendProfilesMap, leaderboard]);

  // Load public collections & custom words
  useEffect(() => {
    if (!authReady) return;
    loadLeaderboardRemote().then(setLeaderboard).catch(() => {});
    loadDailyLeaderboardRemote(daily.dateKey).then(setDailyLeaderboard).catch(() => {});
    loadTournamentsRemote().then(setTournaments).catch(() => {});
    const isStaticHost =
      typeof window !== 'undefined' &&
      (window.location.hostname.endsWith('.github.io') ||
        window.location.protocol === 'file:' ||
        window.location.protocol === 'capacitor:');
    if (!isStaticHost) {
      fetch('/api/custom-words')
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.words && Array.isArray(d.words)) {
            const map: Record<string, Partial<WordEntry>> = {};
            for (const w of d.words as WordEntry[]) {
              map[w.word] = w;
            }
            setCustomDefs(map);
          }
        })
        .catch(() => {});
    }
  }, [authReady, daily.dateKey]);

  // Evaluate achievements when stats change
  useEffect(() => {
    const evaluated = evaluateAchievements({
      totalMatches: matches.length,
      wins: profile.wins,
      totalWords: profile.totalWords,
      highestStreak: profile.highestStreak,
      dailyCompleted: completedDailyToday ? 1 : lastDailyDate ? 1 : 0,
      languagesPlayed,
      socialMatches: matches.filter((m) => m.mode === 'offline' || m.mode === 'online' || m.mode === 'quick').length,
      tournamentsJoined,
      savedWordsCount: savedWords.length,
      level: profile.level,
    });

    setAchievementStates((prev) => {
      let changed = false;
      const next: AchievementState[] = evaluated.map((item) => {
        const old = prev.find((p) => p.achievementId === item.id);
        if (!old || old.progress !== item.progress || old.unlocked !== item.unlocked) {
          changed = true;
          if (item.unlocked && !old?.unlocked && prev.length > 0) {
            const def = ACHIEVEMENTS.find((a) => a.id === item.id);
            if (def) {
              soundFx.play('achievement');
              notify(`Achievement unlocked: ${def.title}`, 'success');
              pushNotification('achievement', 'Achievement Unlocked', `${def.title} (+${def.xpReward} XP)`);
            }
          }
          return { achievementId: item.id, progress: item.progress, unlocked: item.unlocked, updatedAt: Date.now() };
        }
        return old;
      });
      return changed ? next : prev;
    });
  }, [matches, profile.wins, profile.totalWords, profile.highestStreak, profile.level, completedDailyToday, lastDailyDate, languagesPlayed, tournamentsJoined, savedWords.length, notify, pushNotification]);

  // Room state -> ActiveGameSession bridge
  const roomToSession = useCallback((room: RoomState): ActiveGameSession => {
    const p0 = room.players[0] || { id: 'p0', name: 'Player 1', avatarId: 'emerald-fox', rating: 1200 };
    const p1 = room.players[1] || { id: 'p1', name: 'Player 2', avatarId: 'owl-scholar', rating: 1200 };
    const currentIdx: 0 | 1 = room.currentTurnPlayerId === p1.id ? 1 : 0;
    return {
      mode: room.mode,
      language: room.language,
      wordLength: room.wordLength,
      startingWord: room.startingWord,
      currentWord: room.currentWord,
      usedWords: room.usedWords,
      moves: room.moves,
      players: [p0, p1],
      currentPlayerIndex: currentIdx,
      timerSeconds: room.timerSeconds,
      turnDeadline: room.turnDeadline ?? null,
      challenge: room.challenge,
      status: room.status === 'waiting' ? 'playing' : room.status,
      winnerId: room.winnerId,
      winnerName: room.winnerName,
      resultType: room.resultType,
      endReason: room.endReason,
      roomCode: room.code,
    };
  }, []);

  const recordCompletedMatch = useCallback(
    async (opts: {
      mode: ActiveGameSession['mode'];
      language: LanguageCode;
      startingWord: string;
      opponentName: string;
      result: 'win' | 'loss' | 'draw';
      endReason: string;
      words: string[];
      ratingDelta?: number;
      myWordCount?: number;
    }) => {
      const delta = opts.ratingDelta ?? (opts.mode === 'practice' && opts.result === 'win' ? 12 : 0);
      const summary: MatchSummary = {
        id: `m_${Date.now()}_${Math.floor(Math.random() * 9999)}`,
        mode: opts.mode,
        language: opts.language,
        startingWord: opts.startingWord,
        opponentName: opts.opponentName,
        result: opts.result,
        endReason: opts.endReason,
        wordCount: opts.words.length,
        ratingDelta: delta,
        words: opts.words,
        createdAt: Date.now(),
      };
      setMatches((prev) => [summary, ...prev].slice(0, 50));
      setLanguagesPlayed((prev) => (prev.includes(opts.language) ? prev : [...prev, opts.language]));

      const xpGain = opts.result === 'win' ? 60 : opts.result === 'draw' ? 35 : 20;
      const nextWins = profile.wins + (opts.result === 'win' ? 1 : 0);
      const nextLosses = profile.losses + (opts.result === 'loss' ? 1 : 0);
      const nextDraws = profile.draws + (opts.result === 'draw' ? 1 : 0);
      const nextStreak = opts.result === 'win' ? profile.currentStreak + 1 : 0;
      const nextHighest = Math.max(profile.highestStreak, nextStreak);
      const nextXp = profile.xp + xpGain;
      const nextLevel = levelFromXp(nextXp);
      const nextRating = Math.max(100, Math.min(4000, profile.rating + delta));
      const nextTotalWords = profile.totalWords + (opts.myWordCount ?? Math.max(0, opts.words.length - 1));

      const patch: Partial<PublicProfile> = {
        wins: nextWins,
        losses: nextLosses,
        draws: nextDraws,
        currentStreak: nextStreak,
        highestStreak: nextHighest,
        xp: nextXp,
        level: nextLevel,
        rating: nextRating,
        totalWords: nextTotalWords,
        favoriteMode: opts.mode,
      };
      setProfile((prev) => ({ ...prev, ...patch }));

      const newlyUnlockedTiers = AVATAR_TIERS.filter(
        (tier) => tier.minXp > 0 && profile.xp < tier.minXp && nextXp >= tier.minXp
      );
      newlyUnlockedTiers.forEach((tier) => {
        const msg = `${tier.label} avatars unlocked at ${tier.minXp.toLocaleString()} XP!`;
        notify(msg, 'success');
        pushNotification('achievement', 'New Avatars Unlocked', msg);
      });

      if (fbUser) {
        saveMatchRemote(fbUser.uid, summary).catch(() => {});
        updatePublicProfileRemote(fbUser.uid, patch).catch(() => {});
      }
    },
    [profile, fbUser, notify, pushNotification]
  );

  // Track real browser connectivity (Wi-Fi / cellular)
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Keep latest callbacks available for Firestore onSnapshot without re-subscribing
  const recordCompletedMatchRef = useRef(recordCompletedMatch);
  recordCompletedMatchRef.current = recordCompletedMatch;
  const activePlayerIdRef = useRef(activePlayerId);
  activePlayerIdRef.current = activePlayerId;
  const notifyRef = useRef(notify);
  notifyRef.current = notify;

  const detachFirestoreRoom = useCallback(() => {
    if (roomUnsubRef.current) {
      roomUnsubRef.current();
      roomUnsubRef.current = null;
    }
    prevRoomRef.current = null;
  }, []);

  const attachFirestoreRoom = useCallback(
    (code: string) => {
      detachFirestoreRoom();
      roomUnsubRef.current = subscribeFirestoreRoom(
        code,
        (room) => {
          if (!room) {
            setActiveRoom(null);
            prevRoomRef.current = null;
            return;
          }
          const prev = prevRoomRef.current;
          prevRoomRef.current = room;
          setActiveRoom(room);

          if (!prev) {
            if (room.status === 'playing' || room.status === 'challenge') {
              setSession(roomToSession(room));
              setGameFeedback({ tone: 'info', message: `Match started with word ${room.startingWord}.` });
              setScreen('play');
            } else if (room.status === 'finished') {
              setSession(roomToSession(room));
            }
            return;
          }

          if (room.players.length > prev.players.length) {
            soundFx.play('join');
            notifyRef.current('Opponent joined the room.', 'success');
          }

          if (prev.status === 'waiting' && room.status === 'playing') {
            setSession(roomToSession(room));
            setGameFeedback({ tone: 'info', message: `Match started with word ${room.startingWord}.` });
            setScreen('play');
            soundFx.play('match');
            return;
          }

          if (prev.status === 'finished' && room.status === 'playing') {
            recordedMatchIdRef.current = null;
            setSession(roomToSession(room));
            setGameFeedback({ tone: 'info', message: `Rematch started with word ${room.startingWord}.` });
            setScreen('play');
            soundFx.play('match');
            return;
          }

          if (room.status === 'playing') {
            setSession(roomToSession(room));
            if (room.moves.length > prev.moves.length) {
              const lastMove = room.moves[room.moves.length - 1];
              if (lastMove.playerId === activePlayerIdRef.current) {
                soundFx.play('valid');
                setGameFeedback({ tone: 'success', message: `Valid word accepted: ${lastMove.word}.` });
              } else {
                soundFx.play('turn');
                setGameFeedback({ tone: 'info', message: `${lastMove.playerName} played ${lastMove.word}.` });
              }
            }
          } else if (room.status === 'challenge') {
            setSession(roomToSession(room));
            if (prev.status !== 'challenge') {
              soundFx.play('challenge');
              setGameFeedback({
                tone: 'info',
                message: `${room.challenge?.declaredByName || 'Opponent'} declared I'M STUCK!`,
              });
            }
          } else if (room.status === 'finished') {
            setSession(roomToSession(room));
            if (recordedMatchIdRef.current !== room.matchId && room.resultType !== 'cancelled') {
              recordedMatchIdRef.current = room.matchId;
              if (room.resultType === 'draw') soundFx.play('draw');
              else soundFx.play('victory');

              const meId = activePlayerIdRef.current;
              const opp = room.players.find((p) => p.id !== meId);
              const result: 'win' | 'loss' | 'draw' =
                room.resultType === 'draw' ? 'draw' : room.winnerId === meId ? 'win' : 'loss';
              recordCompletedMatchRef.current({
                mode: room.mode,
                language: room.language,
                startingWord: room.startingWord,
                opponentName: opp?.name || 'Opponent',
                result,
                endReason: room.endReason || 'Match complete.',
                words: room.usedWords,
                ratingDelta: room.ratingDeltas?.[meId] || 0,
                myWordCount: room.moves.filter((m) => m.playerId === meId).length,
              });
            }
          }
        },
        (err) => {
          console.warn('Firestore room subscription error:', err);
          const msg = err instanceof Error ? err.message : 'Lost connection to room.';
          notifyRef.current(msg, 'error');
        }
      );
    },
    [detachFirestoreRoom, roomToSession]
  );

  // Clean up real-time listeners on unmount
  useEffect(() => {
    return () => {
      detachFirestoreRoom();
      if (matchmakingUnsubRef.current) {
        matchmakingUnsubRef.current();
        matchmakingUnsubRef.current = null;
      }
    };
  }, [detachFirestoreRoom]);

  // Passive WebSocket status listener (skipped automatically on static hosts like GitHub Pages)
  useEffect(() => {
    gameSocket.connect();
    const unsubStatus = gameSocket.subscribeStatus(setWsStatus);
    return () => {
      unsubStatus();
    };
  }, []);

  // Helper to join a Firestore room by code
  const joinOnlineRoomByCode = useCallback(
    async (rawCode: string) => {
      const code = rawCode.trim().toUpperCase();
      if (!code) return;
      if (!fbUser) {
        pendingInviteCodeRef.current = code;
        notify(`Sign in with Google to join room ${code}.`, 'info');
        return;
      }
      try {
        const room = await joinFirestoreRoom({
          roomCode: code,
          player: {
            id: fbUser.uid,
            name: profile.username,
            avatarId: profile.avatarId,
            rating: profile.rating,
          },
        });
        setActiveRoom(room);
        attachFirestoreRoom(room.code);
        if (room.status === 'playing' || room.status === 'challenge') {
          setSession(roomToSession(room));
          setScreen('play');
        } else {
          notify(`Joined room ${room.code}!`, 'success');
        }
        soundFx.play('join');
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Could not join room.', 'error');
        soundFx.play('invalid');
      }
    },
    [fbUser, profile.username, profile.avatarId, profile.rating, notify, attachFirestoreRoom, roomToSession]
  );

  // Check invite link ?room=CODE or ?page=<screen> (and preserve invite auto-join)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('room');
    if (code) {
      pendingInviteCodeRef.current = code.toUpperCase();
      setScreen('online-lobby');
      window.history.replaceState({}, '', window.location.pathname);
      return;
    }
    const page = params.get('page') as ScreenId | null;
    if (page && VALID_URL_SCREENS.has(page)) {
      setScreen(page === 'help' ? 'help-centre' : page);
      const art = params.get('article');
      if (page === 'learning' && art) {
        setActiveArticleSlug(art);
      }
      return;
    }
    // Restore active local timed/untimed match after refresh
    const savedLocalSession = loadSavedLocalSession();
    if (savedLocalSession && savedLocalSession.status !== 'finished') {
      setSession(savedLocalSession);
      setScreen('play');
    }
  }, []);

  // Persist active local match state (including turnDeadline) so refresh preserves real timer
  useEffect(() => {
    try {
      if (
        session &&
        session.mode !== 'online' &&
        session.mode !== 'quick' &&
        session.status !== 'finished'
      ) {
        localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(session));
      } else if (!session || session.status === 'finished') {
        localStorage.removeItem(LOCAL_SESSION_KEY);
      }
    } catch {
      // ignore storage quota errors
    }
  }, [session]);

  // Dynamic per-page SEO title, meta description & canonical URL
  useEffect(() => {
    const meta =
      screen === 'learning' && activeArticleMeta
        ? {
            title: `${activeArticleMeta.title} | Word Switch Learning Centre`,
            description: activeArticleMeta.summary,
          }
        : PAGE_META[screen] || PAGE_META.dashboard!;
    document.title = meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', meta.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', meta.description);
    const canonicalUrl =
      screen === 'dashboard'
        ? CANONICAL_BASE
        : screen === 'learning' && activeArticleMeta
          ? `${CANONICAL_BASE}?page=learning&article=${encodeURIComponent(activeArticleMeta.slug)}`
          : `${CANONICAL_BASE}?page=${encodeURIComponent(screen)}`;
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', canonicalUrl);
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', canonicalUrl);
  }, [screen, activeArticleMeta]);

  useEffect(() => {
    if (!authReady || !pendingInviteCodeRef.current) return;
    if (!fbUser) return;
    const code = pendingInviteCodeRef.current;
    pendingInviteCodeRef.current = null;
    joinOnlineRoomByCode(code);
  }, [authReady, fbUser, joinOnlineRoomByCode]);

  // Practice Bot automatic turn
  useEffect(() => {
    if (!session || session.mode !== 'practice' || session.status !== 'playing') return;
    if (session.currentPlayerIndex !== 1) return;

    if (botTimerRef.current !== null) window.clearTimeout(botTimerRef.current);
    botTimerRef.current = window.setTimeout(() => {
      if (session.turnDeadline && Date.now() >= session.turnDeadline) {
        return;
      }
      const customList = Object.keys(customDefs);
      const choice = pickBotMove(
        session.currentWord,
        session.usedWords,
        session.language,
        session.difficulty || 'intermediate',
        customList
      );
      if (!choice) {
        // Bot declares I'M STUCK
        setSession((prev) =>
          prev
            ? {
                ...prev,
                status: 'challenge',
                turnDeadline: null,
                challenge: {
                  active: true,
                  declaredById: prev.players[1].id,
                  declaredByName: prev.players[1].name,
                  responderId: prev.players[0].id,
                  responderName: prev.players[0].name,
                  targetWord: prev.currentWord,
                  expiresAt: prev.timerSeconds ? Date.now() + prev.timerSeconds * 1000 : null,
                  timerSeconds: prev.timerSeconds,
                  result: 'pending',
                  proofWord: null,
                },
              }
            : null
        );
        soundFx.play('challenge');
        setGameFeedback({ tone: 'info', message: `${session.players[1].name} declared I'M STUCK! Prove a word to win.` });
        return;
      }

      const v = validateMove({
        currentWord: session.currentWord,
        candidate: choice,
        usedWords: session.usedWords,
        language: session.language,
        customWords: customList,
      });
      if (!v.ok) return;

      const now = Date.now();
      const move = {
        id: `bot_${now}`,
        word: v.normalizedWord,
        previousWord: session.currentWord,
        changedIndex: v.changedIndex,
        fromChar: v.fromChar,
        toChar: v.toChar,
        playerId: session.players[1].id,
        playerName: session.players[1].name,
        timestamp: now,
      };
      setSession((prev) =>
        prev
          ? {
              ...prev,
              currentWord: v.normalizedWord,
              usedWords: [...prev.usedWords, v.normalizedWord],
              moves: [...prev.moves, move],
              currentPlayerIndex: 0,
              turnDeadline: prev.timerSeconds ? now + prev.timerSeconds * 1000 : null,
            }
          : null
      );
      soundFx.play('turn');
      setGameFeedback({ tone: 'info', message: `${session.players[1].name} played ${v.normalizedWord}.` });
    }, 750);

    return () => {
      if (botTimerRef.current !== null) window.clearTimeout(botTimerRef.current);
    };
  }, [session, customDefs]);

  // Game Launchers
  const startOfflineMatch = (cfg: {
    p1: string;
    p2: string;
    language: LanguageCode;
    wordLength: number;
    startingWord: string;
    timerSeconds: number | null;
  }) => {
    handledTimeoutRef.current = null;
    const start = normalizeWord(cfg.startingWord, cfg.language) || pickStartingWord(cfg.language, cfg.wordLength);
    setSession({
      mode: 'offline',
      language: cfg.language,
      wordLength: Array.from(start).length,
      startingWord: start,
      currentWord: start,
      usedWords: [start],
      moves: [],
      players: [
        { id: 'local_p1', name: cfg.p1, avatarId: profile.avatarId },
        { id: 'local_p2', name: cfg.p2, avatarId: 'owl-scholar' },
      ],
      currentPlayerIndex: 0,
      timerSeconds: cfg.timerSeconds,
      turnDeadline: cfg.timerSeconds ? Date.now() + cfg.timerSeconds * 1000 : null,
      challenge: null,
      status: 'playing',
      winnerId: null,
      winnerName: null,
      resultType: null,
      endReason: null,
    });
    setGameFeedback({ tone: 'info', message: `Starting word: ${start}. Change exactly one letter!` });
    setScreen('play');
    soundFx.play('match');
  };

  const startPracticeMatch = (cfg: {
    language: LanguageCode;
    wordLength: number;
    difficulty: BotDifficulty;
    timerSeconds: number | null;
  }) => {
    handledTimeoutRef.current = null;
    const start = pickStartingWord(cfg.language, cfg.wordLength);
    const botLabel = `Bot (${cfg.difficulty.charAt(0).toUpperCase() + cfg.difficulty.slice(1)})`;
    setSession({
      mode: 'practice',
      language: cfg.language,
      wordLength: Array.from(start).length,
      startingWord: start,
      currentWord: start,
      usedWords: [start],
      moves: [],
      players: [
        { id: activePlayerId, name: profile.username, avatarId: profile.avatarId, rating: profile.rating },
        { id: 'ws_bot', name: botLabel, avatarId: 'falcon-ace' },
      ],
      currentPlayerIndex: 0,
      timerSeconds: cfg.timerSeconds,
      turnDeadline: cfg.timerSeconds ? Date.now() + cfg.timerSeconds * 1000 : null,
      difficulty: cfg.difficulty,
      challenge: null,
      status: 'playing',
      winnerId: null,
      winnerName: null,
      resultType: null,
      endReason: null,
      mistakes: [],
    });
    setGameFeedback({ tone: 'info', message: `Practice started with ${start}.` });
    setScreen('play');
    soundFx.play('match');
  };

  const startDailyChallenge = () => {
    handledTimeoutRef.current = null;
    setSession({
      mode: 'daily',
      language: daily.language,
      wordLength: Array.from(daily.startWord).length,
      startingWord: daily.startWord,
      currentWord: daily.startWord,
      usedWords: [daily.startWord],
      moves: [],
      players: [
        { id: activePlayerId, name: profile.username, avatarId: profile.avatarId, rating: profile.rating },
        { id: 'daily_goal', name: `Target: ${daily.targetChain} switches`, avatarId: 'owl-scholar' },
      ],
      currentPlayerIndex: 0,
      timerSeconds: null,
      turnDeadline: null,
      challenge: null,
      status: 'playing',
      winnerId: null,
      winnerName: null,
      resultType: null,
      endReason: null,
      targetChain: daily.targetChain,
    });
    setGameFeedback({ tone: 'info', message: `Daily word: ${daily.startWord}. Build ${daily.targetChain} valid switches!` });
    setScreen('play');
    soundFx.play('match');
  };

  const handleTimeExpired = useCallback(() => {
    if (!session || session.status === 'finished') return;

    const deadline =
      session.status === 'challenge'
        ? (session.challenge?.expiresAt ?? null)
        : (session.turnDeadline ?? null);
    if (!deadline) return;

    const guardKey = `${session.roomCode || session.mode}:${session.status}:${deadline}`;
    if (handledTimeoutRef.current === guardKey) return;
    handledTimeoutRef.current = guardKey;

    if (session.mode === 'online' || session.mode === 'quick') {
      if (!session.roomCode) return;
      if (session.status === 'challenge') {
        expireFirestoreChallenge(session.roomCode, deadline).catch((err) => {
          console.warn('Challenge expiration sync:', err);
        });
      } else {
        expireFirestoreTurn(session.roomCode, deadline).catch((err) => {
          console.warn('Turn expiration sync:', err);
        });
      }
      setGameFeedback({ tone: 'error', message: "TIME'S UP! Ending the match..." });
      notify("TIME'S UP!", 'error');
      return;
    }

    // Local / Offline / Practice expiration
    if (botTimerRef.current !== null) {
      window.clearTimeout(botTimerRef.current);
      botTimerRef.current = null;
    }

    if (session.status === 'challenge' && session.challenge) {
      const endReason = `TIME'S UP! ${session.challenge.responderName} did not prove a valid word in time. Match ended in a draw.`;
      soundFx.play('draw');
      setSession({
        ...session,
        status: 'finished',
        turnDeadline: null,
        challenge: { ...session.challenge, active: false, result: 'draw' },
        winnerId: null,
        winnerName: null,
        resultType: 'draw',
        endReason,
      });
      setGameFeedback({ tone: 'error', message: endReason });
      notify("TIME'S UP! Match ended in a draw.", 'info');
      recordCompletedMatch({
        mode: session.mode,
        language: session.language,
        startingWord: session.startingWord,
        opponentName: session.players[1].name,
        result: 'draw',
        endReason: 'Challenge timer expired',
        words: session.usedWords,
      });
      return;
    }

    const loser = session.players[session.currentPlayerIndex];
    const winner = session.players[session.currentPlayerIndex === 0 ? 1 : 0];
    const endReason = `TIME'S UP! ${loser.name} failed to answer in time. ${winner.name} wins!`;
    soundFx.play('victory');
    setSession({
      ...session,
      status: 'finished',
      turnDeadline: null,
      winnerId: winner.id,
      winnerName: winner.name,
      resultType: 'win',
      endReason,
    });
    setGameFeedback({ tone: 'error', message: endReason });
    notify(`TIME'S UP! ${winner.name} wins.`, 'error');
    const localResult: 'win' | 'loss' = winner.id === activePlayerId ? 'win' : 'loss';
    recordCompletedMatch({
      mode: session.mode,
      language: session.language,
      startingWord: session.startingWord,
      opponentName: session.players[1].name,
      result: localResult,
      endReason: `${loser.name} ran out of time`,
      words: session.usedWords,
      myWordCount: session.moves.filter((m) => m.playerId === activePlayerId).length,
    });
  }, [session, activePlayerId, notify, recordCompletedMatch]);

  // Core Gameplay Actions
  const handleSubmitWord = (candidate: string) => {
    if (!session || session.status !== 'playing') return;
    if (session.turnDeadline && Date.now() >= session.turnDeadline) {
      handleTimeExpired();
      return;
    }

    if (session.mode === 'online' || session.mode === 'quick') {
      if (!session.roomCode) return;
      submitFirestoreMove({
        roomCode: session.roomCode,
        player: { id: activePlayerId, name: profile.username },
        candidate,
        customWords: Object.keys(customDefs),
      })
        .then((res) => {
          if (!res.ok) {
            soundFx.play('invalid');
            setGameFeedback({ tone: 'error', message: res.message });
          }
        })
        .catch((err) => {
          soundFx.play('invalid');
          setGameFeedback({ tone: 'error', message: err instanceof Error ? err.message : 'Move failed.' });
        });
      return;
    }

    const res = validateMove({
      currentWord: session.currentWord,
      candidate,
      usedWords: session.usedWords,
      language: session.language,
      customWords: Object.keys(customDefs),
    });

    if (!res.ok) {
      soundFx.play('invalid');
      setGameFeedback({ tone: 'error', message: res.message });
      if (session.mode === 'practice') {
        setSession((prev) =>
          prev
            ? {
                ...prev,
                mistakes: [...(prev.mistakes || []), { attempted: candidate.toUpperCase(), reason: res.message, afterWord: prev.currentWord }],
              }
            : null
        );
      }
      return;
    }

    soundFx.play('valid');
    const actor = session.players[session.currentPlayerIndex];
    const move = {
      id: `mv_${Date.now()}`,
      word: res.normalizedWord,
      previousWord: session.currentWord,
      changedIndex: res.changedIndex,
      fromChar: res.fromChar,
      toChar: res.toChar,
      playerId: actor.id,
      playerName: actor.name,
      timestamp: Date.now(),
    };

    const nextMoves = [...session.moves, move];
    const nextUsed = [...session.usedWords, res.normalizedWord];

    // Check Daily Challenge completion
    if (session.mode === 'daily' && session.targetChain && nextMoves.length >= session.targetChain) {
      const score = Math.max(100, nextMoves.length * 100);
      const isNewDay = lastDailyDate !== daily.dateKey;
      const nextStreak = isNewDay ? dailyStreak + 1 : dailyStreak;
      setDailyStreak(nextStreak);
      setDailyBest((prev) => Math.max(prev, score));
      setLastDailyDate(daily.dateKey);
      const entry: DailyEntry = {
        uid: activePlayerId,
        username: profile.username,
        dateKey: daily.dateKey,
        startWord: session.startingWord,
        chainLength: nextMoves.length,
        score,
        completed: true,
        createdAt: Date.now(),
      };
      setDailyLeaderboard((prev) => [entry, ...prev.filter((e) => e.uid !== entry.uid)].sort((a, b) => b.score - a.score));
      if (fbUser) saveDailyEntryRemote(fbUser.uid, entry).catch(() => {});

      setSession({
        ...session,
        currentWord: res.normalizedWord,
        usedWords: nextUsed,
        moves: nextMoves,
        status: 'finished',
        winnerId: activePlayerId,
        winnerName: profile.username,
        resultType: 'win',
        endReason: `Daily challenge completed with ${nextMoves.length} switches (${score} pts)!`,
        dailyCompleted: true,
      });
      soundFx.play('victory');
      recordCompletedMatch({
        mode: 'daily',
        language: session.language,
        startingWord: session.startingWord,
        opponentName: 'Daily Challenge',
        result: 'win',
        endReason: `Scored ${score} pts`,
        words: nextUsed,
        myWordCount: nextMoves.length,
      });
      return;
    }

    const nextPlayerIdx: 0 | 1 = session.mode === 'daily' ? 0 : session.currentPlayerIndex === 0 ? 1 : 0;
    const nextDeadline = session.timerSeconds ? Date.now() + session.timerSeconds * 1000 : null;
    setSession({
      ...session,
      currentWord: res.normalizedWord,
      usedWords: nextUsed,
      moves: nextMoves,
      currentPlayerIndex: nextPlayerIdx,
      turnDeadline: nextDeadline,
    });
    setGameFeedback({ tone: 'success', message: `${actor.name}: ${res.normalizedWord} accepted.` });
  };

  const handleDeclareStuck = () => {
    if (!session || session.status !== 'playing') return;
    if (session.turnDeadline && Date.now() >= session.turnDeadline) {
      handleTimeExpired();
      return;
    }
    if (session.mode === 'online' || session.mode === 'quick') {
      if (!session.roomCode) return;
      declareFirestoreStuck(session.roomCode, activePlayerId, profile.username).catch((err) => {
        setGameFeedback({ tone: 'error', message: err instanceof Error ? err.message : 'Action failed.' });
      });
      return;
    }
    const decl = session.players[session.currentPlayerIndex];
    const resp = session.players[session.currentPlayerIndex === 0 ? 1 : 0];
    soundFx.play('challenge');

    // In practice mode, if human declares stuck, bot immediately attempts proof
    if (session.mode === 'practice' && session.currentPlayerIndex === 0) {
      const botProof = pickBotMove(session.currentWord, session.usedWords, session.language, session.difficulty || 'intermediate', Object.keys(customDefs));
      if (botProof) {
        setSession({
          ...session,
          status: 'finished',
          winnerId: resp.id,
          winnerName: resp.name,
          resultType: 'win',
          endReason: `${resp.name} proved ${botProof} is a valid unused word after your stuck declaration.`,
        });
        recordCompletedMatch({
          mode: 'practice',
          language: session.language,
          startingWord: session.startingWord,
          opponentName: resp.name,
          result: 'loss',
          endReason: `Bot proved ${botProof}`,
          words: [...session.usedWords, botProof],
        });
      } else {
        setSession({
          ...session,
          status: 'finished',
          winnerId: null,
          winnerName: null,
          resultType: 'draw',
          endReason: 'Neither player could find another valid word. Match ended in a draw.',
        });
        soundFx.play('draw');
        recordCompletedMatch({
          mode: 'practice',
          language: session.language,
          startingWord: session.startingWord,
          opponentName: resp.name,
          result: 'draw',
          endReason: 'No valid word remained',
          words: session.usedWords,
        });
      }
      return;
    }

    setSession({
      ...session,
      status: 'challenge',
      turnDeadline: null,
      challenge: {
        active: true,
        declaredById: decl.id,
        declaredByName: decl.name,
        responderId: resp.id,
        responderName: resp.name,
        targetWord: session.currentWord,
        expiresAt: session.timerSeconds ? Date.now() + session.timerSeconds * 1000 : null,
        timerSeconds: session.timerSeconds,
        result: 'pending',
        proofWord: null,
      },
    });
    setGameFeedback({ tone: 'info', message: `${decl.name} declared I'M STUCK. ${resp.name} must prove a valid word.` });
  };

  const handleSubmitProof = (candidate: string) => {
    if (!session || session.status !== 'challenge' || !session.challenge) return;
    if (session.challenge.expiresAt && Date.now() >= session.challenge.expiresAt) {
      handleTimeExpired();
      return;
    }
    if (session.mode === 'online' || session.mode === 'quick') {
      if (!session.roomCode) return;
      submitFirestoreProof({
        roomCode: session.roomCode,
        player: { id: activePlayerId, name: profile.username },
        candidate,
        customWords: Object.keys(customDefs),
      })
        .then((res) => {
          if (!res.ok) {
            soundFx.play('invalid');
            setGameFeedback({ tone: 'error', message: res.message });
          }
        })
        .catch((err) => {
          soundFx.play('invalid');
          setGameFeedback({ tone: 'error', message: err instanceof Error ? err.message : 'Proof failed.' });
        });
      return;
    }
    const res = validateMove({
      currentWord: session.challenge.targetWord,
      candidate,
      usedWords: session.usedWords,
      language: session.language,
      customWords: Object.keys(customDefs),
    });
    if (!res.ok) {
      soundFx.play('invalid');
      setGameFeedback({ tone: 'error', message: res.message });
      return;
    }
    const winnerId = session.challenge.responderId;
    const winnerName = session.challenge.responderName;
    const nextUsed = [...session.usedWords, res.normalizedWord];
    setSession({
      ...session,
      currentWord: res.normalizedWord,
      usedWords: nextUsed,
      status: 'finished',
      winnerId,
      winnerName,
      resultType: 'win',
      endReason: `${winnerName} proved a valid word (${res.normalizedWord}).`,
      challenge: { ...session.challenge, active: false, result: 'proven', proofWord: res.normalizedWord },
    });
    soundFx.play('victory');
    recordCompletedMatch({
      mode: session.mode,
      language: session.language,
      startingWord: session.startingWord,
      opponentName: session.challenge.declaredByName,
      result: winnerId === activePlayerId ? 'win' : 'loss',
      endReason: `Proved ${res.normalizedWord}`,
      words: nextUsed,
    });
  };

  const handleGiveUpChallenge = () => {
    if (!session || session.status !== 'challenge') return;
    if (session.mode === 'online' || session.mode === 'quick') {
      if (!session.roomCode) return;
      giveUpFirestoreChallenge(session.roomCode, profile.username).catch((err) => {
        setGameFeedback({ tone: 'error', message: err instanceof Error ? err.message : 'Action failed.' });
      });
      return;
    }
    soundFx.play('draw');
    setSession({
      ...session,
      status: 'finished',
      winnerId: null,
      winnerName: null,
      resultType: 'draw',
      endReason: 'Neither player demonstrated a valid word. Match ended in a draw.',
    });
    recordCompletedMatch({
      mode: session.mode,
      language: session.language,
      startingWord: session.startingWord,
      opponentName: session.players[1].name,
      result: 'draw',
      endReason: 'Stuck challenge draw',
      words: session.usedWords,
    });
  };

  const handleResign = () => {
    if (!session) return;
    if (session.status === 'finished') {
      detachFirestoreRoom();
      setSession(null);
      setActiveRoom(null);
      gameSocket.setActiveRoom(null);
      setScreen('dashboard');
      return;
    }
    if (session.mode === 'online' || session.mode === 'quick') {
      if (!session.roomCode) return;
      resignFirestoreRoom(session.roomCode, activePlayerId, profile.username).catch((err) => {
        setGameFeedback({ tone: 'error', message: err instanceof Error ? err.message : 'Could not resign.' });
      });
      return;
    }
    const other = session.players[session.currentPlayerIndex === 0 ? 1 : 0];
    setSession({
      ...session,
      status: 'finished',
      winnerId: other.id,
      winnerName: other.name,
      resultType: 'win',
      endReason: 'Match ended by resignation.',
    });
    recordCompletedMatch({
      mode: session.mode,
      language: session.language,
      startingWord: session.startingWord,
      opponentName: session.players[1].name,
      result: 'loss',
      endReason: 'Resigned',
      words: session.usedWords,
    });
  };

  const handleRematch = () => {
    if (!session) return;
    if (session.mode === 'online' || session.mode === 'quick') {
      if (!session.roomCode) return;
      recordedMatchIdRef.current = null;
      rematchFirestoreRoom(session.roomCode).catch((err) => {
        setGameFeedback({ tone: 'error', message: err instanceof Error ? err.message : 'Rematch failed.' });
      });
      return;
    }
    if (session.mode === 'offline') {
      startOfflineMatch({
        p1: session.players[0].name,
        p2: session.players[1].name,
        language: session.language,
        wordLength: session.wordLength,
        startingWord: pickStartingWord(session.language, session.wordLength),
        timerSeconds: session.timerSeconds,
      });
    } else if (session.mode === 'daily') {
      startDailyChallenge();
    } else {
      startPracticeMatch({
        language: session.language,
        wordLength: session.wordLength,
        difficulty: session.difficulty || 'intermediate',
        timerSeconds: session.timerSeconds,
      });
    }
  };

  // Profile / Account Handlers
  const handleUpdateProfile = (patch: Partial<PublicProfile>) => {
    if (patch.avatarId && !isAvatarUnlocked(patch.avatarId, profile.xp || 0)) {
      const opt = getAvatarOption(patch.avatarId);
      const needed = Math.max(0, opt.minXp - (profile.xp || 0));
      notify(
        `${opt.label} unlocks at ${opt.minXp.toLocaleString()} XP (${needed.toLocaleString()} XP to go).`,
        'info'
      );
      return;
    }
    if (patch.themeId && !getTheme(patch.themeId).isLight) {
      lastDarkThemeRef.current = patch.themeId;
    }
    setProfile((prev) => ({ ...prev, ...patch }));
    if (fbUser) updatePublicProfileRemote(fbUser.uid, patch).catch(() => {});
    notify(
      patch.themeId
        ? `Theme set to ${getTheme(patch.themeId).name}.`
        : patch.avatarId
          ? `Avatar updated to ${getAvatarOption(patch.avatarId).label}.`
          : 'Profile updated.',
      'success'
    );
  };

  const isLightMode = getTheme(profile.themeId).isLight;
  const handleToggleLightDark = () => {
    const nextTheme: ThemeId = isLightMode ? lastDarkThemeRef.current : 'arctic-white';
    setProfile((prev) => ({ ...prev, themeId: nextTheme }));
    if (fbUser) updatePublicProfileRemote(fbUser.uid, { themeId: nextTheme }).catch(() => {});
    soundFx.play('click');
  };

  const handleUpdatePrefs = (patch: Partial<UserPreferences>) => {
    setPrefs((prev) => ({ ...prev, ...patch }));
    if (fbUser) updateUserPrefsRemote(fbUser.uid, patch).catch(() => {});
  };

  const handleSaveWord = (entry: WordEntry) => {
    if (savedWords.some((s) => s.word === entry.word && s.language === entry.language)) {
      notify(`${entry.word} is already in your collection.`, 'info');
      return;
    }
    const item: SavedWordItem = {
      id: `${entry.language}_${entry.word}`,
      word: entry.word,
      language: entry.language,
      definition: entry.definition,
      partOfSpeech: entry.partOfSpeech,
      pronunciation: entry.pronunciation,
      example: entry.example,
      mastered: false,
      createdAt: Date.now(),
    };
    setSavedWords((prev) => [item, ...prev]);
    if (fbUser) saveVocabWordRemote(fbUser.uid, item).catch(() => {});
    notify(`Saved "${entry.word}" to your vocabulary.`, 'success');
  };

  const handleSignInGoogle = async () => {
    try {
      const user = await signInWithGooglePopup();
      const synced = await ensureUserDocuments(user, { profile, prefs });
      setProfile(synced.profile);
      setPrefs(synced.prefs);
      notify(`Signed in as ${synced.profile.username}.`, 'success');
    } catch (err) {
      notify(formatAuthError(err), 'error');
    }
  };

  const handleAddFriendInstant = async (target: PublicProfile) => {
    if (!fbUser) {
      notify('Sign in with Google to add friends.', 'info');
      return;
    }
    if (target.uid === fbUser.uid) return;
    if (liveFriendIds.includes(target.uid)) {
      notify(`You are already friends with ${target.username}.`, 'info');
      return;
    }
    try {
      const res = await addFriendInstantRemote(
        { ...profile, uid: fbUser.uid },
        target
      );
      if (res.status === 'already_friends') {
        notify(`You are already friends with ${target.username}.`, 'info');
      } else {
        notify(`${target.username} added to your friends list!`, 'success');
      }
    } catch (err) {
      console.error('Failed to add friend:', err);
      notify('Could not add friend right now. Please try again.', 'error');
    }
  };

  const handleRemoveFriendInstant = async (friendUid: string, friendName: string) => {
    if (!fbUser) return;
    try {
      await removeFriendRemote(fbUser.uid, friendUid);
      notify(`${friendName} removed from friends.`, 'info');
    } catch (err) {
      console.error('Failed to remove friend:', err);
      notify('Could not remove friend right now. Please try again.', 'error');
    }
  };

  const handleInviteFriend = async (friend: FriendListItem) => {
    if (!fbUser) {
      notify('Sign in with Google to invite friends.', 'info');
      return;
    }
    try {
      const room = await createFirestoreRoom({
        language: profile.preferredLanguage || 'en',
        wordLength: 4,
        timerSeconds: 60,
        isPrivate: true,
        host: {
          id: fbUser.uid,
          name: profile.username,
          avatarId: profile.avatarId,
          rating: profile.rating,
        },
      });
      setActiveRoom(room);
      attachFirestoreRoom(room.code);
      setScreen('online-lobby');
      const url = `${window.location.origin}${window.location.pathname}?room=${room.code}`;
      let shared = false;
      if (typeof navigator !== 'undefined' && navigator.share) {
        try {
          await navigator.share({
            title: 'WORD SWITCH Match Invite',
            text: `Join my Word Switch room ${room.code}!`,
            url,
          });
          shared = true;
        } catch {
          // User dismissed share sheet; fall back to clipboard copy
        }
      }
      if (!shared) {
        try {
          await navigator.clipboard.writeText(url);
          notify(`Room ${room.code} ready! Invite link copied for ${friend.username}.`, 'success');
        } catch {
          notify(`Room ${room.code} ready! Share code ${room.code} with ${friend.username}.`, 'success');
        }
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not create invite room.', 'error');
    }
  };

  const handleRefreshPlayers = async () => {
    const freshBoard = await loadLeaderboardRemote().catch(() => []);
    if (freshBoard.length > 0) setLeaderboard(freshBoard);
    if (fbUser?.uid && friendUidsKey) {
      const uids = friendUidsKey.split(',').filter(Boolean);
      const profiles = await loadFriendProfilesRemote(uids).catch(() => []);
      if (profiles.length > 0) {
        const map: Record<string, PublicProfile> = {};
        for (const p of profiles) map[p.uid] = p;
        setFriendProfilesMap(map);
      }
    }
  };

  const handleSignOut = async () => {
    const currentUid = fbUser?.uid;
    if (currentUid) {
      await setPresenceRemote(currentUid, false).catch(() => {});
    }
    detachFirestoreRoom();
    if (matchmakingUnsubRef.current) {
      matchmakingUnsubRef.current();
      matchmakingUnsubRef.current = null;
    }
    setSearchingMatch(false);
    setActiveRoom(null);
    setFriendships([]);
    setFriendProfilesMap({});
    await signOutAccount();
    setFbUser(null);
    notify('Signed out. Offline and guest play remain available.', 'info');
  };

  const handleDeleteAccount = async () => {
    if (fbUser) {
      await deleteAllUserFriendshipsRemote(fbUser.uid).catch(() => {});
      await deleteAccountRemote(fbUser.uid).catch(() => {});
      await signOutAccount().catch(() => {});
    }
    localStorage.removeItem(STORAGE_KEY);
    setProfile(makeDefaultProfile(guestId));
    setPrefs(DEFAULT_PREFS);
    setFriendships([]);
    setFriendProfilesMap({});
    setSavedWords([]);
    setMatches([]);
    setAchievementStates([]);
    setNotifications([]);
    notify('Account data cleared.', 'info');
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTarget || reportDetails.trim().length < 4) return;
    try {
      if (fbUser) {
        await submitReportRemote(fbUser.uid, reportTarget, reportReason, reportDetails.trim());
      } else {
        await fetch('/api/report', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ targetName: reportTarget, reason: reportReason, details: reportDetails.trim() }),
        });
      }
      notify('Report submitted for moderation review.', 'success');
      setReportTarget(null);
      setReportDetails('');
    } catch {
      notify('Could not submit report right now.', 'error');
    }
  };

  const handleSupportSubmit = async (payload: {
    name: string;
    email: string;
    category: string;
    description: string;
  }): Promise<{ ok: boolean; message: string }> => {
    if (fbUser) {
      await submitSupportMessageRemote(fbUser.uid, payload);
      return {
        ok: true,
        message: 'Thank you! Your support request was saved securely to the Word Switch review queue.',
      };
    }
    const isStaticHost =
      typeof window !== 'undefined' &&
      (window.location.hostname.endsWith('.github.io') ||
        window.location.protocol === 'file:' ||
        window.location.protocol === 'capacitor:');
    if (isStaticHost) {
      return {
        ok: false,
        message: 'Please sign in with Google to submit a support request securely from this hosted copy.',
      };
    }
    const resp = await fetch('/api/support', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await resp.json().catch(() => ({}))) as { error?: string };
    if (!resp.ok) {
      return { ok: false, message: data.error || 'Could not submit your request right now.' };
    }
    return {
      ok: true,
      message: 'Thank you! Your message has been recorded by the server for review.',
    };
  };

  const navClick = (target: ScreenId) => {
    soundFx.play('click');
    setShowMobileMenu(false);
    setShowMoreMenu(false);
    if (target !== 'learning') {
      setActiveArticleSlug(null);
      setActiveArticleMeta(null);
    }
    setScreen(target);
    try {
      const nextUrl =
        target === 'dashboard'
          ? window.location.pathname
          : `${window.location.pathname}?page=${encodeURIComponent(target)}`;
      window.history.replaceState({}, '', nextUrl);
    } catch {
      // ignore history errors in sandboxed iframes
    }
  };

  const primaryNavItems: { id: ScreenId; label: string }[] = [
    { id: 'dashboard', label: 'Home' },
    { id: 'modes', label: strings.navPlay },
    { id: 'how-to-play', label: 'How to Play' },
    { id: 'rules', label: 'Rules' },
    { id: 'learning', label: 'Learning' },
    { id: 'help-centre', label: 'Help' },
  ];

  const moreNavItems: { id: ScreenId; label: string }[] = [
    { id: 'about', label: 'About Us' },
    { id: 'contact', label: 'Contact Us' },
    { id: 'daily', label: strings.navDaily },
    { id: 'leaderboards', label: strings.navRank },
    { id: 'dictionary', label: strings.navDict },
    { id: 'themes', label: strings.themes },
    { id: 'tournaments', label: 'Tournaments' },
    { id: 'achievements', label: 'Achievements' },
    { id: 'friends', label: 'Friends' },
  ];

  return (
    <div className="min-h-screen ws-canvas flex flex-col pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
      {/* Rainbow accent bar for Cyber Rainbow theme */}
      {profile.themeId === 'cyber-rainbow' && <div className="h-1 ws-rainbow-bar w-full" />}

      {/* Upgraded Responsive Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--ws-border-subtle)] bg-[var(--ws-bg)]/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowMobileMenu((v) => !v)}
              aria-label={showMobileMenu ? 'Close menu' : 'Open navigation menu'}
              aria-expanded={showMobileMenu}
              className={`md:hidden w-9 h-9 ${btnRadius} ws-surface-2 border flex items-center justify-center cursor-pointer`}
            >
              {showMobileMenu ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => navClick('dashboard')}
              className="text-base sm:text-lg font-display font-extrabold tracking-tight ws-accent-text whitespace-nowrap shrink-0 cursor-pointer"
            >
              WORD SWITCH
            </button>
          </div>

          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-5 text-sm font-medium ws-muted">
            {primaryNavItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navClick(item.id)}
                className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  screen === item.id || (item.id === 'help-centre' && screen === 'help')
                    ? 'text-[var(--ws-text)] underline underline-offset-8 decoration-[var(--ws-accent)]'
                    : 'hover:text-[var(--ws-text)]'
                }`}
              >
                {item.label}
              </button>
            ))}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowMoreMenu((v) => !v)}
                aria-expanded={showMoreMenu}
                className="whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1 hover:text-[var(--ws-text)]"
              >
                <span>More</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {showMoreMenu && (
                <div
                  className="absolute right-0 mt-3 w-48 rounded-xl ws-surface border shadow-xl py-1.5 z-40"
                  role="menu"
                >
                  {moreNavItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      role="menuitem"
                      onClick={() => navClick(item.id)}
                      className={`w-full px-3.5 py-2 text-left text-xs font-medium hover:bg-[var(--ws-surface-2)] cursor-pointer ${
                        screen === item.id ? 'ws-accent-text' : 'text-[var(--ws-text)]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 min-w-0">
            <button
              type="button"
              onClick={handleToggleLightDark}
              aria-label={isLightMode ? 'Switch to dark mode' : 'Switch to light mode'}
              title={isLightMode ? 'Switch to dark mode' : 'Switch to light mode'}
              className={`w-9 h-9 ${btnRadius} ws-surface-2 border flex items-center justify-center cursor-pointer hover:border-[var(--ws-accent)] transition-colors shrink-0`}
            >
              {isLightMode ? <Moon className="w-4 h-4 ws-accent-text" /> : <Sun className="w-4 h-4 ws-accent-text" />}
            </button>
            <div className="hidden sm:block shrink-0">
              <PWAInstallButton compact />
            </div>
            <button
              type="button"
              onClick={() => navClick(fbUser ? 'profile' : 'modes')}
              className={`px-3 sm:px-4 h-9 ${btnRadius} ws-accent-bg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer max-w-[96px] sm:max-w-none truncate`}
            >
              {fbUser ? profile.username.split(' ')[0] : 'Play'}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Navigation */}
        {showMobileMenu && (
          <nav
            aria-label="Mobile menu"
            className="md:hidden border-t border-[var(--ws-border-subtle)] bg-[var(--ws-bg)] px-4 py-4 space-y-4 max-h-[75vh] overflow-y-auto"
          >
            <div className="grid grid-cols-2 gap-2">
              {[...primaryNavItems, { id: 'about' as ScreenId, label: 'About Us' }, { id: 'contact' as ScreenId, label: 'Contact Us' }].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navClick(item.id)}
                  className={`px-3 py-2.5 rounded-xl border text-left text-xs font-semibold cursor-pointer ${
                    screen === item.id ? 'ws-accent-bg border-transparent' : 'ws-surface border-[var(--ws-border-subtle)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="pt-2 border-t border-[var(--ws-border-subtle)] grid grid-cols-3 gap-2 text-[11px] ws-muted">
              {[
                { id: 'daily' as ScreenId, label: 'Daily' },
                { id: 'leaderboards' as ScreenId, label: 'Rankings' },
                { id: 'dictionary' as ScreenId, label: 'Dictionary' },
                { id: 'themes' as ScreenId, label: 'Themes' },
                { id: 'tournaments' as ScreenId, label: 'Tournaments' },
                { id: 'settings' as ScreenId, label: 'Settings' },
                { id: 'privacy' as ScreenId, label: 'Privacy' },
                { id: 'terms' as ScreenId, label: 'Terms' },
                { id: 'disclaimer' as ScreenId, label: 'Disclaimer' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navClick(item.id)}
                  className="py-1.5 text-left hover:text-[var(--ws-text)] cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </nav>
        )}
      </header>

      {/* Non-intrusive top banner slot (hidden during active gameplay, collapsed while ads disabled) */}
      {screen !== 'play' && (
        <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 pt-3">
          <AdSlot slotId="AD_TOP_BANNER" />
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">
        {screen === 'dashboard' && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
            {/* Hero Split */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
                <div className="space-y-3">
                  <p className="text-xs ws-accent-text font-medium tracking-wide">
                    {strings.slogan}
                  </p>
                  <h1 className="text-4xl sm:text-5xl font-display font-extrabold leading-[1.08] tracking-tight" style={{ textWrap: 'balance' }}>
                    One letter separates every word.
                  </h1>
                  <p className="text-base ws-muted max-w-lg leading-relaxed">
                    Challenge friends online in real time, pass and play offline, master 10 languages, and prove your vocabulary when opponents get stuck.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => navClick('online-lobby')}
                    className={`px-6 h-12 ${btnRadius} ws-accent-bg font-semibold text-sm flex items-center gap-2 cursor-pointer whitespace-nowrap`}
                  >
                    <Wifi className="w-4 h-4" />
                    <span>Play Online</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navClick('offline-setup')}
                    className={`px-5 h-12 ${btnRadius} ws-surface border font-semibold text-sm flex items-center gap-2 cursor-pointer hover:border-[var(--ws-accent)] whitespace-nowrap`}
                  >
                    <Users className="w-4 h-4" />
                    <span>Offline 2-Player</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navClick('practice-setup')}
                    className={`px-5 h-12 ${btnRadius} ws-surface border font-medium text-sm ws-muted hover:text-[var(--ws-text)] cursor-pointer whitespace-nowrap`}
                  >
                    Practice Bot
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs ws-muted font-mono-num pt-1">
                  <span>Rating {profile.rating}</span>
                  <span aria-hidden="true">·</span>
                  <span>Level {profile.level}</span>
                  <span aria-hidden="true">·</span>
                  <span>{LANGUAGE_LIST.length} languages</span>
                  <span aria-hidden="true">·</span>
                  <span>{dailyStreak}d daily streak</span>
                </div>
              </div>

              <div className="lg:col-span-6 relative rounded-3xl overflow-hidden ws-surface border min-h-[260px] flex items-end">
                {!heroImgFailed && (
                  <img
                    src={GENERATED_ASSETS.heroBanner}
                    alt="Minimalist obsidian and emerald WORD SWITCH letter tiles"
                    loading="eager"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
                <div className="relative p-6 w-full space-y-2 text-white">
                  <div className="text-xs text-white/75 font-mono-num">
                    3–7 letters · Classic &amp; extended chains
                  </div>
                  <div className="font-mono-num text-sm sm:text-base font-semibold tracking-wider">
                    FOOD → GOOD → GOAD · SPADE → SPARE → SHADE
                  </div>
                </div>
              </div>
            </section>

            {/* Quick Mode Strip */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { id: 'daily' as ScreenId, title: 'Daily Challenge', sub: `${daily.startWord} · ${daily.resetUtcLabel}`, icon: Calendar },
                { id: 'matchmaking' as ScreenId, title: 'Quick Match', sub: 'Skill-based online pairing', icon: Swords },
                { id: 'tournaments' as ScreenId, title: 'Tournaments', sub: 'Knockout & round robin', icon: Trophy },
                { id: 'achievements' as ScreenId, title: 'Achievements', sub: `${achievementStates.filter((a) => a.unlocked).length}/${ACHIEVEMENTS.length} unlocked`, icon: Award },
              ].map((card) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => navClick(card.id)}
                  className="ws-surface border rounded-2xl p-5 text-left space-y-2.5 hover:border-[var(--ws-accent)] transition-colors cursor-pointer"
                >
                  <card.icon className="w-5 h-5 ws-accent-text" />
                  <div className="font-display font-semibold text-base">{card.title}</div>
                  <div className="text-xs ws-muted">{card.sub}</div>
                </button>
              ))}
            </section>

            {/* Secondary Hub Access + Word of the Day */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 ws-surface border rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-display font-semibold">Word of the Day</h2>
                  <button type="button" onClick={() => navClick('dictionary')} className="text-xs ws-accent-text cursor-pointer">
                    Open Dictionary
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-6">
                  <WordTiles word={daily.wordOfTheDay.word} size="md" boardStyle={prefs.boardStyle} />
                  <div className="flex-1 min-w-[200px] space-y-1">
                    <div className="text-xs ws-muted">
                      {daily.wordOfTheDay.partOfSpeech}
                      {daily.wordOfTheDay.pronunciation ? ` · ${daily.wordOfTheDay.pronunciation}` : ''}
                    </div>
                    <p className="text-sm">{daily.wordOfTheDay.definition}</p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 ws-surface border rounded-2xl p-6 flex flex-col justify-between gap-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar avatarId={profile.avatarId} name={profile.username} size={42} />
                    <div>
                      <div className="text-sm font-semibold">{profile.username}</div>
                      <div className="text-xs ws-muted">{fbUser ? 'Cloud synced' : 'Guest mode'}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowNotifs(true)}
                    className="w-9 h-9 rounded-lg ws-surface-2 border flex items-center justify-center relative cursor-pointer"
                    aria-label="Open notifications"
                  >
                    <Bell className="w-4 h-4" />
                    {unreadNotifs > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full ws-accent-bg text-[10px] font-bold flex items-center justify-center">
                        {unreadNotifs}
                      </span>
                    )}
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs">
                  <button type="button" onClick={() => navClick('friends')} className="p-2.5 rounded-xl ws-surface-2 border flex flex-col items-center gap-1 cursor-pointer">
                    <Users className="w-4 h-4 ws-accent-text" /> <span>Friends</span>
                  </button>
                  <button type="button" onClick={() => navClick('settings')} className="p-2.5 rounded-xl ws-surface-2 border flex flex-col items-center gap-1 cursor-pointer">
                    <Settings className="w-4 h-4 ws-accent-text" /> <span>Settings</span>
                  </button>
                  <button type="button" onClick={() => navClick('help')} className="p-2.5 rounded-xl ws-surface-2 border flex flex-col items-center gap-1 cursor-pointer">
                    <HelpCircle className="w-4 h-4 ws-accent-text" /> <span>Help</span>
                  </button>
                </div>
              </div>
            </section>
          </div>
        )}

        {screen === 'modes' && (
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
            <div className="space-y-1">
              <h2 className="text-2xl font-display font-bold">Choose Game Mode</h2>
              <p className="text-sm ws-muted">Play offline on one device, compete online, train against AI, or enter tournaments.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { id: 'online-lobby' as ScreenId, title: 'Online Multiplayer', desc: 'Create or join rooms with shareable codes and real-time turns.', icon: Wifi },
                { id: 'matchmaking' as ScreenId, title: 'Quick Match', desc: 'Automatic skill-based opponent pairing with live queue.', icon: Swords },
                { id: 'offline-setup' as ScreenId, title: 'Offline 2-Player', desc: 'Pass-and-play on the same device without internet.', icon: Users },
                { id: 'practice-setup' as ScreenId, title: 'Practice vs Bot', desc: 'Five difficulty levels and mistake review.', icon: Play },
                { id: 'daily' as ScreenId, title: 'Daily Challenge', desc: 'New shared word every UTC day with streak tracking.', icon: Flame },
                { id: 'tournaments' as ScreenId, title: 'Tournaments', desc: 'Host or join knockout and round-robin competitions.', icon: Trophy },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => navClick(m.id)}
                  className="ws-surface border rounded-2xl p-6 text-left space-y-3 hover:border-[var(--ws-accent)] transition-colors cursor-pointer"
                >
                  <m.icon className="w-6 h-6 ws-accent-text" />
                  <div className="font-display font-semibold text-lg">{m.title}</div>
                  <p className="text-sm ws-muted">{m.desc}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {screen === 'offline-setup' && (
          <OfflineSetupView defaultLang={prefs.gameLanguage} buttonStyle={prefs.buttonStyle} onStart={startOfflineMatch} />
        )}

        {screen === 'practice-setup' && (
          <PracticeSetupView defaultLang={prefs.gameLanguage} buttonStyle={prefs.buttonStyle} onStart={startPracticeMatch} />
        )}

        {screen === 'online-lobby' && (
          <OnlineLobbyView
            defaultLang={prefs.gameLanguage}
            buttonStyle={prefs.buttonStyle}
            connectionStatus={onlineConnStatus}
            statusLabel={onlineStatusLabel}
            isSignedIn={Boolean(fbUser)}
            onSignInPrompt={handleSignInGoogle}
            activeRoom={activeRoom}
            localPlayerId={activePlayerId}
            onCreateRoom={async (opts) => {
              if (!fbUser) {
                notify('Sign in with Google to create a live room.', 'info');
                return;
              }
              try {
                const room = await createFirestoreRoom({
                  customCode: opts.customCode,
                  language: opts.language,
                  wordLength: opts.wordLength,
                  timerSeconds: opts.timerSeconds,
                  isPrivate: opts.isPrivate,
                  host: {
                    id: fbUser.uid,
                    name: profile.username,
                    avatarId: profile.avatarId,
                    rating: profile.rating,
                  },
                });
                recordedMatchIdRef.current = null;
                setActiveRoom(room);
                attachFirestoreRoom(room.code);
                notify(`Room ${room.code} created! Share the code with your friend.`, 'success');
              } catch (err) {
                notify(err instanceof Error ? err.message : 'Could not create room.', 'error');
                soundFx.play('invalid');
              }
            }}
            onJoinRoom={(code) => {
              joinOnlineRoomByCode(code);
            }}
            onToggleReady={(ready) => {
              if (!activeRoom || !fbUser) return;
              toggleFirestoreReady(activeRoom.code, fbUser.uid, ready).catch((err) => {
                notify(err instanceof Error ? err.message : 'Could not update ready state.', 'error');
              });
            }}
            onLeaveRoom={() => {
              const code = activeRoom?.code;
              detachFirestoreRoom();
              setActiveRoom(null);
              gameSocket.setActiveRoom(null);
              if (code && fbUser) {
                leaveFirestoreRoom(code, fbUser.uid).catch(() => {});
              }
            }}
            onOpenMatchmaking={() => navClick('matchmaking')}
            onNotify={notify}
          />
        )}

        {screen === 'matchmaking' && (
          <MatchmakingView
            defaultLang={prefs.gameLanguage}
            buttonStyle={prefs.buttonStyle}
            searching={searchingMatch}
            queueSize={queueSize}
            isSignedIn={Boolean(fbUser)}
            onSignInPrompt={handleSignInGoogle}
            onStartSearch={async (language, wordLength) => {
              if (!fbUser) {
                notify('Sign in with Google to play Quick Match.', 'info');
                return;
              }
              if (matchmakingUnsubRef.current) {
                matchmakingUnsubRef.current();
                matchmakingUnsubRef.current = null;
              }
              setSearchingMatch(true);
              setQueueSize(1);
              try {
                const unsub = await joinFirestoreMatchmaking({
                  player: {
                    id: fbUser.uid,
                    name: profile.username,
                    avatarId: profile.avatarId,
                    rating: profile.rating,
                  },
                  language,
                  wordLength,
                  blockedIds: prefs.blockedIds,
                  onQueueCount: setQueueSize,
                  onMatched: (room) => {
                    matchmakingUnsubRef.current = null;
                    setSearchingMatch(false);
                    recordedMatchIdRef.current = null;
                    setActiveRoom(room);
                    attachFirestoreRoom(room.code);
                    setSession(roomToSession(room));
                    setScreen('play');
                    soundFx.play('match');
                    notify('Match found! Starting now.', 'success');
                  },
                  onError: (msg) => {
                    setSearchingMatch(false);
                    notify(msg, 'error');
                  },
                });
                matchmakingUnsubRef.current = unsub;
              } catch (err) {
                setSearchingMatch(false);
                notify(err instanceof Error ? err.message : 'Matchmaking failed.', 'error');
              }
            }}
            onCancel={() => {
              if (matchmakingUnsubRef.current) {
                matchmakingUnsubRef.current();
                matchmakingUnsubRef.current = null;
              }
              setSearchingMatch(false);
              if (fbUser) cancelFirestoreMatchmaking(fbUser.uid).catch(() => {});
            }}
          />
        )}

        {screen === 'play' && session && (
          <GameplayView
            session={session}
            uiLanguage={prefs.uiLanguage}
            localPlayerId={activePlayerId}
            soundEnabled={prefs.soundEnabled}
            onToggleSound={() => handleUpdatePrefs({ soundEnabled: !prefs.soundEnabled })}
            buttonStyle={prefs.buttonStyle}
            boardStyle={prefs.boardStyle}
            connectionStatus={onlineConnStatus}
            feedback={gameFeedback}
            onSubmitWord={handleSubmitWord}
            onDeclareStuck={handleDeclareStuck}
            onSubmitProof={handleSubmitProof}
            onGiveUpChallenge={handleGiveUpChallenge}
            onTimeExpired={handleTimeExpired}
            onResign={handleResign}
            onExit={() => {
              handledTimeoutRef.current = null;
              detachFirestoreRoom();
              setSession(null);
              setActiveRoom(null);
              gameSocket.setActiveRoom(null);
              setScreen('dashboard');
            }}
            onRematch={handleRematch}
          />
        )}

        {screen === 'daily' && (
          <DailyChallengeView
            daily={daily}
            selectedLength={dailyLength}
            onChangeLength={setDailyLength}
            streak={dailyStreak}
            bestScore={dailyBest}
            completedToday={completedDailyToday}
            leaderboard={dailyLeaderboard}
            buttonStyle={prefs.buttonStyle}
            onStartDaily={startDailyChallenge}
            onShareResult={async () => {
              const text = `WORD SWITCH Daily (${daily.dateKey}) — Start: ${daily.startWord} (${daily.startWord.length}L) · Best: ${dailyBest} pts · Streak: ${dailyStreak} days`;
              try {
                await navigator.clipboard.writeText(text);
                notify('Daily summary copied to clipboard.', 'success');
              } catch {
                notify(text, 'info');
              }
            }}
          />
        )}

        {screen === 'leaderboards' && (
          <LeaderboardsView
            profiles={leaderboard}
            currentProfile={profile}
            friendIds={liveFriendIds}
            dailyEntries={dailyLeaderboard}
            tournaments={tournaments}
            onAddFriend={handleAddFriendInstant}
            onOpenReport={(name) => setReportTarget(name)}
          />
        )}

        {screen === 'friends' && (
          <FriendsView
            currentProfile={profile}
            allProfiles={leaderboard}
            friends={friendListItems}
            friendIds={liveFriendIds}
            blockedIds={prefs.blockedIds}
            isSignedIn={Boolean(fbUser)}
            onSignInPrompt={handleSignInGoogle}
            onAddFriend={handleAddFriendInstant}
            onRemoveFriend={handleRemoveFriendInstant}
            onInviteFriend={handleInviteFriend}
            onRefreshPlayers={handleRefreshPlayers}
            onToggleBlock={(uid) => {
              const exists = prefs.blockedIds.includes(uid);
              handleUpdatePrefs({
                blockedIds: exists ? prefs.blockedIds.filter((id) => id !== uid) : [...prefs.blockedIds, uid],
              });
              notify(exists ? 'User unblocked.' : 'User blocked from matchmaking.', 'info');
            }}
            onOpenReport={(name) => setReportTarget(name)}
          />
        )}

        {screen === 'tournaments' && (
          <TournamentsView
            tournaments={tournaments}
            buttonStyle={prefs.buttonStyle}
            isSignedIn={Boolean(fbUser)}
            onSignInPrompt={handleSignInGoogle}
            onCreate={async (data) => {
              if (!fbUser) return;
              const created = await createTournamentRemote(fbUser.uid, profile, data);
              setTournaments((prev) => [created, ...prev]);
              setTournamentsJoined((c) => c + 1);
              notify(`Tournament "${created.name}" created.`, 'success');
            }}
            onJoin={async (tournamentId) => {
              if (!fbUser) return;
              await joinTournamentRemote(tournamentId, fbUser.uid, profile);
              setTournaments((prev) =>
                prev.map((t) => (t.id === tournamentId ? { ...t, participantCount: t.participantCount + 1 } : t))
              );
              setTournamentsJoined((c) => c + 1);
              notify('Joined tournament bracket.', 'success');
            }}
          />
        )}

        {screen === 'dictionary' && (
          <DictionaryView
            defaultLang={prefs.gameLanguage}
            savedWords={savedWords}
            customDefs={customDefs}
            isAdmin={isAdmin}
            buttonStyle={prefs.buttonStyle}
            onSaveWord={handleSaveWord}
            onRemoveSaved={(id) => {
              setSavedWords((prev) => prev.filter((s) => s.id !== id));
              if (fbUser) deleteVocabWordRemote(fbUser.uid, id).catch(() => {});
            }}
            onToggleMastered={(id) => {
              setSavedWords((prev) => prev.map((s) => (s.id === id ? { ...s, mastered: !s.mastered } : s)));
            }}
            onAddCustomWord={async (entry) => {
              if (!fbUser) {
                notify('Admin sign-in required.', 'error');
                return;
              }
              const token = await fbUser.getIdToken();
              const res = await fetch('/api/custom-words', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(entry),
              });
              if (res.ok) {
                const json = await res.json();
                setCustomDefs((prev) => ({ ...prev, [json.entry.word]: json.entry }));
                notify(`Added ${json.entry.word} to ${entry.language.toUpperCase()} dictionary.`, 'success');
              } else {
                const err = await res.json().catch(() => ({ error: 'Request rejected.' }));
                notify(err.error || 'Could not add word.', 'error');
              }
            }}
          />
        )}

        {screen === 'achievements' && (
          <AchievementsView profile={profile} states={achievementStates} />
        )}

        {screen === 'themes' && (
          <ThemesView
            activeTheme={profile.themeId}
            prefs={prefs}
            avatarId={profile.avatarId}
            xp={profile.xp || 0}
            isLightMode={isLightMode}
            onToggleLightDark={handleToggleLightDark}
            onApplyTheme={(id: ThemeId) => handleUpdateProfile({ themeId: id })}
            onUpdatePrefs={handleUpdatePrefs}
            onChangeAvatar={(id) => handleUpdateProfile({ avatarId: id })}
          />
        )}

        {(screen === 'profile' || screen === 'settings') && (
          <ProfileSettingsView
            mode={screen}
            profile={profile}
            prefs={prefs}
            matches={matches}
            isSignedIn={Boolean(fbUser)}
            userEmail={fbUser?.email || null}
            isLightMode={isLightMode}
            onToggleLightDark={handleToggleLightDark}
            onSignIn={handleSignInGoogle}
            onSignOut={handleSignOut}
            onUpdateProfile={handleUpdateProfile}
            onUpdatePrefs={handleUpdatePrefs}
            onDeleteAccount={handleDeleteAccount}
            onNavigate={(target) => navClick(target)}
          />
        )}

        {screen === 'about' && (
          <AboutView buttonStyle={prefs.buttonStyle} onNavigate={navClick} />
        )}

        {screen === 'how-to-play' && (
          <HowToPlayView buttonStyle={prefs.buttonStyle} boardStyle={prefs.boardStyle} onNavigate={navClick} />
        )}

        {screen === 'rules' && (
          <RulesView buttonStyle={prefs.buttonStyle} onNavigate={navClick} />
        )}

        {(screen === 'help-centre' || screen === 'help') && (
          <HelpCentreView
            buttonStyle={prefs.buttonStyle}
            onNavigate={navClick}
            isSignedIn={Boolean(fbUser)}
            defaultEmail={fbUser?.email || ''}
            defaultName={fbUser ? profile.username : ''}
            onSignInPrompt={handleSignInGoogle}
            onSubmitSupport={handleSupportSubmit}
          />
        )}

        {screen === 'privacy' && <PrivacyPolicyView onNavigate={navClick} />}

        {screen === 'terms' && <TermsView onNavigate={navClick} />}

        {screen === 'disclaimer' && <DisclaimerView onNavigate={navClick} />}

        {screen === 'contact' && (
          <ContactView
            buttonStyle={prefs.buttonStyle}
            onNavigate={navClick}
            isSignedIn={Boolean(fbUser)}
            defaultEmail={fbUser?.email || ''}
            defaultName={fbUser ? profile.username : ''}
            onSignInPrompt={handleSignInGoogle}
            onSubmitSupport={handleSupportSubmit}
          />
        )}

        {screen === 'learning' && (
          <LearningCentreView
            buttonStyle={prefs.buttonStyle}
            initialArticleSlug={activeArticleSlug}
            onArticleChange={(art) => {
              setActiveArticleMeta(art);
              setActiveArticleSlug(art?.slug || null);
              try {
                const nextUrl = art
                  ? `${window.location.pathname}?page=learning&article=${encodeURIComponent(art.slug)}`
                  : `${window.location.pathname}?page=learning`;
                window.history.replaceState({}, '', nextUrl);
              } catch {
                // ignore history errors
              }
            }}
            onPlayNow={() => navClick('modes')}
          />
        )}
      </main>

      {/* Non-intrusive Footer AdSlot (hidden during gameplay, collapsed when disabled) */}
      {screen !== 'play' && (
        <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 pt-8">
          <AdSlot slotId="AD_FOOTER" />
        </div>
      )}

      {/* Full Website Footer (Responsive on Mobile & Desktop) */}
      <footer className="border-t border-[var(--ws-border-subtle)] py-8 mt-8 bg-[var(--ws-surface)]/30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-xs">
            <div className="col-span-2 sm:col-span-1 space-y-2">
              <div className="font-display font-extrabold text-sm ws-accent-text">WORD SWITCH</div>
              <p className="ws-muted leading-relaxed">
                Change a letter. Create a word. Challenge your friends online or offline across 10 languages.
              </p>
            </div>
            <div className="space-y-2">
              <div className="font-semibold text-[var(--ws-text)]">Play &amp; Learn</div>
              <ul className="space-y-1.5 ws-muted">
                <li><button type="button" onClick={() => navClick('modes')} className="hover:text-[var(--ws-text)] cursor-pointer">Play Game</button></li>
                <li><button type="button" onClick={() => navClick('how-to-play')} className="hover:text-[var(--ws-text)] cursor-pointer">How to Play</button></li>
                <li><button type="button" onClick={() => navClick('rules')} className="hover:text-[var(--ws-text)] cursor-pointer">Game Rules</button></li>
                <li><button type="button" onClick={() => navClick('learning')} className="hover:text-[var(--ws-text)] cursor-pointer">Learning Centre</button></li>
                <li><button type="button" onClick={() => navClick('themes')} className="hover:text-[var(--ws-text)] cursor-pointer inline-flex items-center gap-1"><Palette className="w-3 h-3" /> Themes</button></li>
              </ul>
            </div>
            <div className="space-y-2">
              <div className="font-semibold text-[var(--ws-text)]">Information</div>
              <ul className="space-y-1.5 ws-muted">
                <li><button type="button" onClick={() => navClick('about')} className="hover:text-[var(--ws-text)] cursor-pointer">About Word Switch</button></li>
                <li><button type="button" onClick={() => navClick('help-centre')} className="hover:text-[var(--ws-text)] cursor-pointer">Help &amp; Support</button></li>
                <li><button type="button" onClick={() => navClick('contact')} className="hover:text-[var(--ws-text)] cursor-pointer">Contact Us</button></li>
                <li><button type="button" onClick={() => navClick('settings')} className="hover:text-[var(--ws-text)] cursor-pointer">Settings</button></li>
              </ul>
            </div>
            <div className="space-y-2">
              <div className="font-semibold text-[var(--ws-text)]">Legal</div>
              <ul className="space-y-1.5 ws-muted">
                <li><button type="button" onClick={() => navClick('privacy')} className="hover:text-[var(--ws-text)] cursor-pointer">Privacy Policy</button></li>
                <li><button type="button" onClick={() => navClick('terms')} className="hover:text-[var(--ws-text)] cursor-pointer">Terms &amp; Conditions</button></li>
                <li><button type="button" onClick={() => navClick('disclaimer')} className="hover:text-[var(--ws-text)] cursor-pointer">Disclaimer</button></li>
              </ul>
            </div>
          </div>
          <div className="pt-4 border-t border-[var(--ws-border-subtle)] flex flex-wrap items-center justify-between gap-2 text-[11px] ws-muted">
            <span>© 2026 WORD SWITCH. All rights reserved.</span>
            <span>Built for fair, educational word play.</span>
          </div>
        </div>
      </footer>

      {/* Compact Mobile Bottom Nav (< 10% viewport height) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 min-h-14 py-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] ws-surface border-t grid grid-cols-5">
        {[
          { id: 'dashboard' as ScreenId, label: 'Home', icon: Home },
          { id: 'modes' as ScreenId, label: 'Play', icon: Play },
          { id: 'daily' as ScreenId, label: 'Daily', icon: Calendar },
          { id: 'dictionary' as ScreenId, label: 'Words', icon: BookOpen },
          { id: 'profile' as ScreenId, label: 'Profile', icon: UserIcon },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => navClick(item.id)}
            className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium cursor-pointer ${
              screen === item.id ? 'ws-accent-text' : 'ws-muted'
            }`}
          >
            <item.icon className="w-4 h-4" />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Notifications Modal */}
      <Modal open={showNotifs} onClose={() => setShowNotifs(false)} title="Notifications">
        <div className="space-y-3">
          {notifications.length === 0 ? (
            <p className="text-sm ws-muted">You are all caught up.</p>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))}
                className="text-xs ws-accent-text cursor-pointer"
              >
                Mark all as read
              </button>
              <div className="space-y-2">
                {notifications.map((n) => (
                  <div key={n.id} className="ws-surface-2 rounded-xl p-3 text-sm space-y-0.5">
                    <div className="font-semibold text-xs">{n.title}</div>
                    <div className="text-xs ws-muted">{n.body}</div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </Modal>

      {/* Report Modal */}
      <Modal open={Boolean(reportTarget)} onClose={() => setReportTarget(null)} title={`Report ${reportTarget || ''}`}>
        <form onSubmit={handleSubmitReport} className="space-y-4">
          <label className="block space-y-1 text-sm">
            <span className="ws-muted text-xs">Reason</span>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value as typeof reportReason)}
              className="w-full h-10 px-3 rounded-lg ws-surface-2 border"
            >
              <option value="cheating">Suspicious / cheating activity</option>
              <option value="inappropriate_name">Inappropriate username</option>
              <option value="harassment">Abusive behaviour</option>
              <option value="spam">Spam</option>
              <option value="other">Other</option>
            </select>
          </label>
          <label className="block space-y-1 text-sm">
            <span className="ws-muted text-xs">Details</span>
            <textarea
              required
              minLength={4}
              maxLength={500}
              rows={3}
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              className="w-full p-3 rounded-lg ws-surface-2 border"
              placeholder="Describe what happened..."
            />
          </label>
          <button type="submit" className={`w-full h-11 ${btnRadius} ws-accent-bg text-sm font-semibold cursor-pointer`}>
            Submit Report
          </button>
        </form>
      </Modal>

      {/* Toast Stack */}
      {toasts.length > 0 && (
        <div className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] md:bottom-5 left-3 right-3 sm:left-auto z-50 flex flex-col items-end gap-2 pointer-events-none">
          {toasts.map((t) => (
            <div key={t.id} className="pointer-events-auto max-w-sm w-full">
              <ToastItem
                message={t.message}
                tone={t.tone}
                onDismiss={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
