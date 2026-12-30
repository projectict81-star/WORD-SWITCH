import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut as fbSignOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type {
  DailyEntry,
  FriendshipRecord,
  LanguageCode,
  MatchSummary,
  NotificationRecord,
  PublicProfile,
  SavedWordItem,
  ThemeId,
  TournamentRecord,
  UserPreferences,
} from '../shared/types.ts';

const app = initializeApp(firebaseConfig);
export const db =
  firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== '(default)'
    ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
    : getFirestore(app);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export function formatAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  const msg = err instanceof Error ? err.message : '';
  if (code) {
    console.warn('Firebase Auth error:', code, msg);
  }
  if (code === 'auth/unauthorized-domain') {
    return `Domain "${window.location.hostname}" is not authorized in Firebase Console → Authentication → Settings → Authorized domains.`;
  }
  if (code === 'auth/operation-not-allowed' || code === 'auth/configuration-not-found') {
    return 'Enable the Google sign-in provider in Firebase Console → Authentication → Sign-in method.';
  }
  if (code === 'auth/popup-blocked') {
    return 'Sign-in popup was blocked by Chrome. Please allow popups for this site and try again.';
  }
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return 'Google sign-in was cancelled.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Network error while contacting Google sign-in. Please check your connection.';
  }
  if (code === 'auth/internal-error' || msg.includes('missing initial state')) {
    return 'Browser blocked sign-in state inside an iframe. Try opening the app in a full Chrome tab.';
  }
  return `Google sign-in failed${code ? ` (${code})` : ''}. Check Authentication settings in Firebase Console.`;
}

export const ADMIN_EMAIL = 'projectict81@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn(
        `Firestore database "${firebaseConfig.projectId}" is offline or not yet created. Local & WebSocket multiplayer remain available.`
      );
      return false;
    }
    // Permission denied on non-existent test doc still proves live connection
    return true;
  }
}

export function isValidFirestoreId(id: string): boolean {
  return typeof id === 'string' && id.length >= 1 && id.length <= 128 && /^[a-zA-Z0-9_-]+$/.test(id);
}

export function makeSafeDocId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 100);
  return cleaned.length > 0 ? cleaned : `id_${Date.now()}`;
}

export async function signInWithGooglePopup(): Promise<User> {
  const cred = await signInWithPopup(auth, googleProvider);
  return cred.user;
}

export async function signOutAccount(): Promise<void> {
  await fbSignOut(auth);
}

export async function ensureUserDocuments(
  user: User,
  defaults: { profile: PublicProfile; prefs: UserPreferences }
): Promise<{ profile: PublicProfile; prefs: UserPreferences }> {
  const uid = user.uid;
  const pubRef = doc(db, 'publicProfiles', uid);
  const privRef = doc(db, 'users', uid);

  let profile = { ...defaults.profile, uid };
  let prefs = { ...defaults.prefs };

  try {
    const pubSnap = await getDoc(pubRef);
    if (pubSnap.exists()) {
      profile = { ...profile, ...(pubSnap.data() as PublicProfile), uid };
    } else {
      const safeName = (defaults.profile.username || user.displayName || 'Player').replace(/\s+/g, ' ').trim().slice(0, 24) || 'Player';
      const payload = {
        uid,
        username: safeName.length >= 2 ? safeName : 'Player',
        avatarId: defaults.profile.avatarId || 'emerald-fox',
        country: (defaults.profile.country || '').slice(0, 60),
        preferredLanguage: defaults.profile.preferredLanguage || 'en',
        themeId: defaults.profile.themeId || 'classic-neon',
        rating: 1200,
        wins: 0,
        losses: 0,
        draws: 0,
        totalWords: 0,
        currentStreak: 0,
        highestStreak: 0,
        favoriteMode: 'practice',
        xp: Math.min(1000000, Math.max(0, defaults.profile.xp || 0)),
        level: Math.min(500, Math.max(1, defaults.profile.level || 1)),
        showCountry: true,
        showStats: true,
        updatedAt: serverTimestamp(),
      };
      await setDoc(pubRef, payload);
      profile = { ...profile, ...payload };
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `publicProfiles/${uid}`);
  }

  try {
    const privSnap = await getDoc(privRef);
    if (privSnap.exists()) {
      prefs = { ...prefs, ...(privSnap.data() as Partial<UserPreferences>) };
    } else {
      await setDoc(privRef, {
        uid,
        email: (user.email || '').slice(0, 160),
        uiLanguage: prefs.uiLanguage,
        gameLanguage: prefs.gameLanguage,
        soundEnabled: prefs.soundEnabled,
        soundVolume: prefs.soundVolume,
        animationsEnabled: prefs.animationsEnabled,
        reducedMotion: prefs.reducedMotion,
        notificationsEnabled: prefs.notificationsEnabled,
        buttonStyle: prefs.buttonStyle,
        boardStyle: prefs.boardStyle,
        blockedIds: prefs.blockedIds.slice(0, 100),
        friendIds: prefs.friendIds.slice(0, 100),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
  }

  return { profile, prefs };
}

export async function updatePublicProfileRemote(uid: string, patch: Partial<PublicProfile>): Promise<void> {
  const path = `publicProfiles/${uid}`;
  try {
    const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (patch.username !== undefined) clean.username = patch.username.trim().slice(0, 24);
    if (patch.avatarId !== undefined) clean.avatarId = patch.avatarId.slice(0, 40);
    if (patch.country !== undefined) clean.country = patch.country.slice(0, 60);
    if (patch.preferredLanguage !== undefined) clean.preferredLanguage = patch.preferredLanguage;
    if (patch.themeId !== undefined) clean.themeId = patch.themeId;
    if (patch.rating !== undefined) clean.rating = Math.max(100, Math.min(4000, Math.round(patch.rating)));
    if (patch.wins !== undefined) clean.wins = Math.max(0, Math.round(patch.wins));
    if (patch.losses !== undefined) clean.losses = Math.max(0, Math.round(patch.losses));
    if (patch.draws !== undefined) clean.draws = Math.max(0, Math.round(patch.draws));
    if (patch.totalWords !== undefined) clean.totalWords = Math.max(0, Math.round(patch.totalWords));
    if (patch.currentStreak !== undefined) clean.currentStreak = Math.max(0, Math.round(patch.currentStreak));
    if (patch.highestStreak !== undefined) clean.highestStreak = Math.max(0, Math.round(patch.highestStreak));
    if (patch.favoriteMode !== undefined) clean.favoriteMode = patch.favoriteMode.slice(0, 32);
    if (patch.xp !== undefined) clean.xp = Math.max(0, Math.round(patch.xp));
    if (patch.level !== undefined) clean.level = Math.max(1, Math.min(500, Math.round(patch.level)));
    if (patch.showCountry !== undefined) clean.showCountry = patch.showCountry;
    if (patch.showStats !== undefined) clean.showStats = patch.showStats;
    await updateDoc(doc(db, 'publicProfiles', uid), clean);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function updateUserPrefsRemote(uid: string, patch: Partial<UserPreferences>): Promise<void> {
  const path = `users/${uid}`;
  try {
    const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (patch.uiLanguage !== undefined) clean.uiLanguage = patch.uiLanguage;
    if (patch.gameLanguage !== undefined) clean.gameLanguage = patch.gameLanguage;
    if (patch.soundEnabled !== undefined) clean.soundEnabled = patch.soundEnabled;
    if (patch.soundVolume !== undefined) clean.soundVolume = Math.max(0, Math.min(1, patch.soundVolume));
    if (patch.animationsEnabled !== undefined) clean.animationsEnabled = patch.animationsEnabled;
    if (patch.reducedMotion !== undefined) clean.reducedMotion = patch.reducedMotion;
    if (patch.notificationsEnabled !== undefined) clean.notificationsEnabled = patch.notificationsEnabled;
    if (patch.buttonStyle !== undefined) clean.buttonStyle = patch.buttonStyle;
    if (patch.boardStyle !== undefined) clean.boardStyle = patch.boardStyle;
    if (patch.blockedIds !== undefined) clean.blockedIds = patch.blockedIds.slice(0, 100);
    if (patch.friendIds !== undefined) clean.friendIds = patch.friendIds.slice(0, 100);
    await updateDoc(doc(db, 'users', uid), clean);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function saveMatchRemote(uid: string, match: MatchSummary): Promise<void> {
  const id = makeSafeDocId(match.id);
  const path = `users/${uid}/matches/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'matches', id), {
      uid,
      mode: match.mode,
      language: match.language,
      startingWord: match.startingWord.slice(0, 20),
      opponentName: match.opponentName.slice(0, 40),
      result: match.result,
      endReason: match.endReason.slice(0, 80),
      wordCount: Math.max(0, Math.min(500, match.wordCount)),
      ratingDelta: Math.max(-100, Math.min(100, match.ratingDelta)),
      words: match.words.slice(0, 200).map((w) => w.slice(0, 24)),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function loadMatchesRemote(uid: string): Promise<MatchSummary[]> {
  const path = `users/${uid}/matches`;
  try {
    const q = query(collection(db, 'users', uid, 'matches'), orderBy('createdAt', 'desc'), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        mode: data.mode,
        language: data.language,
        startingWord: data.startingWord,
        opponentName: data.opponentName,
        result: data.result,
        endReason: data.endReason,
        wordCount: data.wordCount,
        ratingDelta: data.ratingDelta,
        words: Array.isArray(data.words) ? data.words : [],
        createdAt: data.createdAt?.toMillis?.() || Date.now(),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveVocabWordRemote(uid: string, item: SavedWordItem): Promise<void> {
  const id = makeSafeDocId(`${item.language}_${item.word}`);
  const path = `users/${uid}/vocabulary/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'vocabulary', id), {
      uid,
      word: item.word.slice(0, 24),
      language: item.language,
      definition: item.definition.slice(0, 320),
      partOfSpeech: item.partOfSpeech.slice(0, 40),
      pronunciation: item.pronunciation.slice(0, 80),
      example: item.example.slice(0, 260),
      mastered: item.mastered,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function deleteVocabWordRemote(uid: string, id: string): Promise<void> {
  const safeId = makeSafeDocId(id);
  const path = `users/${uid}/vocabulary/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'vocabulary', safeId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function loadLeaderboardRemote(): Promise<PublicProfile[]> {
  const path = 'publicProfiles';
  try {
    const q = query(collection(db, path), where('showStats', '==', true), orderBy('rating', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as PublicProfile);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    const code = (err as { code?: string })?.code || '';
    if (code === 'permission-denied' || msg.includes('Missing or insufficient permissions')) {
      console.warn(`Firestore publicProfiles read blocked. Publish firestore.rules in Firebase Console for ${firebaseConfig.projectId}.`);
      return [];
    }
    // Fallback without orderBy if composite index isn't built yet
    try {
      const q2 = query(collection(db, path), where('showStats', '==', true), limit(50));
      const snap2 = await getDocs(q2);
      return snap2.docs.map((d) => d.data() as PublicProfile).sort((a, b) => (b.rating || 1200) - (a.rating || 1200));
    } catch (innerErr) {
      const innerMsg = innerErr instanceof Error ? innerErr.message : String(innerErr);
      const innerCode = (innerErr as { code?: string })?.code || '';
      if (innerCode === 'permission-denied' || innerMsg.includes('Missing or insufficient permissions')) {
        console.warn(`Firestore publicProfiles read blocked. Publish firestore.rules in Firebase Console for ${firebaseConfig.projectId}.`);
        return [];
      }
      handleFirestoreError(innerErr, OperationType.LIST, path);
    }
  }
}

export async function saveDailyEntryRemote(uid: string, entry: DailyEntry): Promise<void> {
  const safeDate = makeSafeDocId(entry.dateKey);
  const userPath = `users/${uid}/dailyEntries/${safeDate}`;
  const lbId = makeSafeDocId(`${entry.dateKey}_${uid}`);
  const lbPath = `dailyLeaderboard/${lbId}`;

  try {
    const ref = doc(db, 'users', uid, 'dailyEntries', safeDate);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const prev = snap.data().score || 0;
      if (entry.score >= prev) {
        await updateDoc(ref, {
          chainLength: entry.chainLength,
          score: entry.score,
          completed: entry.completed,
        });
      }
    } else {
      await setDoc(ref, {
        uid,
        username: entry.username.slice(0, 24),
        dateKey: entry.dateKey,
        startWord: entry.startWord.slice(0, 16),
        chainLength: entry.chainLength,
        score: entry.score,
        completed: entry.completed,
        createdAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, userPath);
  }

  if (entry.completed) {
    try {
      const lbRef = doc(db, 'dailyLeaderboard', lbId);
      const lbSnap = await getDoc(lbRef);
      if (lbSnap.exists()) {
        const prev = lbSnap.data().score || 0;
        if (entry.score >= prev) {
          await updateDoc(lbRef, {
            chainLength: entry.chainLength,
            score: entry.score,
            completed: true,
          });
        }
      } else {
        await setDoc(lbRef, {
          uid,
          username: entry.username.slice(0, 24),
          dateKey: entry.dateKey,
          startWord: entry.startWord.slice(0, 16),
          chainLength: entry.chainLength,
          score: entry.score,
          completed: true,
          createdAt: serverTimestamp(),
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, lbPath);
    }
  }
}

export async function loadDailyLeaderboardRemote(dateKey: string): Promise<DailyEntry[]> {
  const path = 'dailyLeaderboard';
  try {
    const q = query(collection(db, path), where('completed', '==', true), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          uid: data.uid,
          username: data.username,
          dateKey: data.dateKey,
          startWord: data.startWord,
          chainLength: data.chainLength,
          score: data.score,
          completed: Boolean(data.completed),
          createdAt: data.createdAt?.toMillis?.() || Date.now(),
        };
      })
      .filter((e) => e.dateKey === dateKey)
      .sort((a, b) => b.score - a.score);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    const code = (err as { code?: string })?.code || '';
    if (code === 'permission-denied' || msg.includes('Missing or insufficient permissions')) {
      console.warn(`Firestore dailyLeaderboard read blocked. Publish firestore.rules in Firebase Console for ${firebaseConfig.projectId}.`);
      return [];
    }
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function loadTournamentsRemote(): Promise<TournamentRecord[]> {
  const path = 'tournaments';
  try {
    const q = query(collection(db, path), where('isPrivate', '==', false), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TournamentRecord, 'id'>) }));
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    const code = (err as { code?: string })?.code || '';
    if (code === 'permission-denied' || msg.includes('Missing or insufficient permissions')) {
      console.warn(`Firestore tournaments read blocked. Publish firestore.rules in Firebase Console for ${firebaseConfig.projectId}.`);
      return [];
    }
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createTournamentRemote(
  uid: string,
  profile: PublicProfile,
  data: {
    name: string;
    description: string;
    format: 'knockout' | 'round_robin' | 'group_knockout';
    language: LanguageCode;
    maxParticipants: number;
    isPrivate: boolean;
    startDate: string;
    endDate: string;
  }
): Promise<TournamentRecord> {
  const id = makeSafeDocId(`trn_${Date.now()}_${uid.slice(0, 6)}`);
  const path = `tournaments/${id}`;
  try {
    await setDoc(doc(db, 'tournaments', id), {
      name: data.name.slice(0, 64),
      description: data.description.slice(0, 280),
      format: data.format,
      language: data.language,
      maxParticipants: Math.max(2, Math.min(64, data.maxParticipants)),
      participantCount: 1,
      status: 'open',
      isPrivate: data.isPrivate,
      creatorId: uid,
      creatorName: profile.username.slice(0, 24),
      startDate: data.startDate.slice(0, 32),
      endDate: data.endDate.slice(0, 32),
      createdAt: serverTimestamp(),
    });
    await setDoc(doc(db, 'tournaments', id, 'participants', uid), {
      uid,
      username: profile.username.slice(0, 24),
      rating: profile.rating,
      wins: 0,
      points: 0,
      joinedAt: serverTimestamp(),
    });
    return {
      id,
      ...data,
      participantCount: 1,
      status: 'open',
      creatorId: uid,
      creatorName: profile.username,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function joinTournamentRemote(tournamentId: string, uid: string, profile: PublicProfile): Promise<void> {
  const safeId = makeSafeDocId(tournamentId);
  const pRef = doc(db, 'tournaments', safeId, 'participants', uid);
  const path = `tournaments/${safeId}/participants/${uid}`;
  try {
    const existing = await getDoc(pRef);
    if (existing.exists()) return;
    await setDoc(pRef, {
      uid,
      username: profile.username.slice(0, 24),
      rating: profile.rating,
      wins: 0,
      points: 0,
      joinedAt: serverTimestamp(),
    });
    await updateDoc(doc(db, 'tournaments', safeId), {
      participantCount: increment(1),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export function makeFriendshipPairId(uid1: string, uid2: string): string {
  const a = uid1.trim();
  const b = uid2.trim();
  const [userA, userB] = a < b ? [a, b] : [b, a];
  return `${userA}__${userB}`;
}

export function timestampToMs(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) return value;
  if (value && typeof value === 'object') {
    const asTs = value as { toMillis?: () => number; seconds?: number };
    if (typeof asTs.toMillis === 'function') {
      const ms = asTs.toMillis();
      return Number.isFinite(ms) && ms > 0 ? ms : null;
    }
    if (typeof asTs.seconds === 'number') {
      return asTs.seconds * 1000;
    }
  }
  return null;
}

export async function addFriendInstantRemote(
  from: PublicProfile,
  to: PublicProfile
): Promise<{ status: 'added' | 'already_friends'; pairId: string }> {
  if (!from.uid || !to.uid) {
    throw new Error('Missing player account information.');
  }
  if (from.uid === to.uid) {
    throw new Error('You cannot add yourself as a friend.');
  }
  if (!isValidFirestoreId(from.uid) || !isValidFirestoreId(to.uid)) {
    throw new Error('Invalid player identifier.');
  }
  const [first, second] = from.uid < to.uid ? [from, to] : [to, from];
  const pairId = `${first.uid}__${second.uid}`;
  const path = `friendships/${pairId}`;
  const ref = doc(db, 'friendships', pairId);

  const safeName = (raw: string) => raw.replace(/\s+/g, ' ').trim().slice(0, 24) || 'Player';
  const safeAvatar = (raw: string) => raw.trim().slice(0, 40) || 'emerald-fox';

  try {
    const result = await runTransaction(db, async (tx) => {
      const existing = await tx.get(ref);
      if (existing.exists()) {
        return 'already_friends' as const;
      }
      tx.set(ref, {
        pairId,
        userIds: [first.uid, second.uid],
        userA: first.uid,
        userB: second.uid,
        userAName: safeName(first.username),
        userAAvatarId: safeAvatar(first.avatarId),
        userBName: safeName(second.username),
        userBAvatarId: safeAvatar(second.avatarId),
        addedBy: from.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return 'added' as const;
    });
    return { status: result, pairId };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function removeFriendRemote(myUid: string, friendUid: string): Promise<void> {
  if (!myUid || !friendUid || myUid === friendUid) return;
  const pairId = makeFriendshipPairId(myUid, friendUid);
  const path = `friendships/${pairId}`;
  try {
    await deleteDoc(doc(db, 'friendships', pairId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function subscribeFriendshipsRemote(
  uid: string,
  onUpdate: (items: FriendshipRecord[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const path = 'friendships';
  const q = query(collection(db, path), where('userIds', 'array-contains', uid), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const items: FriendshipRecord[] = snap.docs
        .map((d) => {
          const data = d.data();
          const pairIds = Array.isArray(data.userIds) ? data.userIds : [];
          if (pairIds.length !== 2) return null;
          return {
            pairId: String(data.pairId || d.id),
            userIds: [String(pairIds[0]), String(pairIds[1])] as [string, string],
            userA: String(data.userA || pairIds[0]),
            userB: String(data.userB || pairIds[1]),
            userAName: String(data.userAName || 'Player'),
            userAAvatarId: String(data.userAAvatarId || 'emerald-fox'),
            userBName: String(data.userBName || 'Player'),
            userBAvatarId: String(data.userBAvatarId || 'emerald-fox'),
            addedBy: String(data.addedBy || ''),
            createdAt: timestampToMs(data.createdAt) || Date.now(),
            updatedAt: timestampToMs(data.updatedAt) || Date.now(),
          };
        })
        .filter((x): x is FriendshipRecord => x !== null)
        .sort((a, b) => b.createdAt - a.createdAt);
      onUpdate(items);
    },
    (err) => {
      const msg = err instanceof Error ? err.message : String(err);
      const code = (err as { code?: string })?.code || '';
      if (code === 'permission-denied' || msg.includes('Missing or insufficient permissions')) {
        console.warn(`Firestore friendships read blocked. Deploy firestore.rules for ${firebaseConfig.projectId}.`);
        onUpdate([]);
        return;
      }
      if (onError) {
        onError(err);
      } else {
        handleFirestoreError(err, OperationType.LIST, path);
      }
    }
  );
}

export async function loadFriendProfilesRemote(uids: string[]): Promise<PublicProfile[]> {
  const unique = Array.from(new Set(uids.filter((u) => isValidFirestoreId(u)))).slice(0, 50);
  if (unique.length === 0) return [];
  const results = await Promise.all(
    unique.map(async (uid) => {
      try {
        const snap = await getDoc(doc(db, 'publicProfiles', uid));
        return snap.exists() ? ({ ...(snap.data() as PublicProfile), uid: snap.id }) : null;
      } catch {
        return null;
      }
    })
  );
  return results.filter((p): p is PublicProfile => p !== null);
}

export async function setPresenceRemote(uid: string, isOnline: boolean): Promise<void> {
  if (!uid || !isValidFirestoreId(uid)) return;
  try {
    await updateDoc(doc(db, 'publicProfiles', uid), {
      isOnline,
      lastSeen: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Presence updates are best-effort and must never break gameplay or sign-out
  }
}

export async function deleteAllUserFriendshipsRemote(uid: string): Promise<void> {
  if (!uid) return;
  try {
    const q = query(collection(db, 'friendships'), where('userIds', 'array-contains', uid), limit(100));
    const snap = await getDocs(q);
    await Promise.all(snap.docs.map((d) => deleteDoc(d.ref).catch(() => {})));
  } catch {
    // Best-effort cleanup during account deletion
  }
}

export async function submitReportRemote(
  uid: string,
  targetName: string,
  reason: 'inappropriate_name' | 'harassment' | 'cheating' | 'spam' | 'other',
  details: string
): Promise<void> {
  const id = makeSafeDocId(`rep_${Date.now()}_${uid.slice(0, 6)}`);
  const path = `reports/${id}`;
  try {
    await setDoc(doc(db, 'reports', id), {
      reporterId: uid,
      targetName: targetName.slice(0, 40),
      reason,
      details: details.slice(0, 500),
      status: 'open',
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function submitSupportMessageRemote(
  uid: string,
  payload: { name: string; email: string; category: string; description: string }
): Promise<string> {
  const id = makeSafeDocId(`sup_${Date.now()}_${uid.slice(0, 6)}`);
  const path = `reports/${id}`;
  const formattedDetails = [
    payload.name.trim() ? `From: ${payload.name.trim().slice(0, 80)}` : 'From: (not provided)',
    `Email: ${payload.email.trim().slice(0, 160)}`,
    `Category: ${payload.category.slice(0, 32)}`,
    '',
    payload.description.trim().slice(0, 1500),
  ].join('\n');
  try {
    await setDoc(doc(db, 'reports', id), {
      reporterId: uid,
      targetName: `Support:${payload.category}`.slice(0, 40),
      reason: 'other',
      details: formattedDetails,
      status: 'open',
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function addNotificationRemote(uid: string, notif: Omit<NotificationRecord, 'id' | 'createdAt'>): Promise<void> {
  const id = makeSafeDocId(`n_${Date.now()}_${Math.floor(Math.random() * 999)}`);
  const path = `users/${uid}/notifications/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'notifications', id), {
      uid,
      type: notif.type,
      title: notif.title.slice(0, 80),
      body: notif.body.slice(0, 240),
      read: notif.read,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function deleteAccountRemote(uid: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'publicProfiles', uid));
    await deleteDoc(doc(db, 'users', uid));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `users/${uid}`);
  }
}

export type { ThemeId };
