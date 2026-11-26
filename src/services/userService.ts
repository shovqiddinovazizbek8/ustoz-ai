import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { allocateUniquePublicId, isValidPublicId } from '../lib/publicId';
import {
  calculateRegistrationPromotion,
  clampPassingMasteryPercent,
  DEFAULT_PLATFORM_SETTINGS,
} from '../lib/promotion';
import {
  recordMasteryCompletion,
  toLocalDateKey,
  type StreakState,
} from '../lib/streak';
import type {
  AppLanguage,
  AuthProviderType,
  ContactRequest,
  PlanTier,
  PlatformSettings,
  SubscriptionLog,
  ThemeMode,
  UserProfile,
} from '../types';

export function isBootstrapAdminEmail(email?: string | null): boolean {
  return email?.toLowerCase() === 'shovqiddinovazizbek8@gmail.com';
}

export function detectAuthProvider(user: User): AuthProviderType {
  const providerId = user.providerData?.[0]?.providerId || '';
  return providerId.includes('apple') ? 'apple' : 'google';
}

export async function ensureUserProfile(
  firebaseUser: User,
  preferredLanguage: AppLanguage,
  theme: ThemeMode
): Promise<UserProfile> {
  const userRef = doc(db, 'users', firebaseUser.uid);
  try {
    const existingSnap = await getDoc(userRef);
    if (existingSnap.exists()) {
      return existingSnap.data() as UserProfile;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${firebaseUser.uid}`);
  }

  let settings = DEFAULT_PLATFORM_SETTINGS;
  try {
    const settingsSnap = await getDoc(doc(db, 'settings', 'platform'));
    if (settingsSnap.exists()) {
      settings = { ...DEFAULT_PLATFORM_SETTINGS, ...(settingsSnap.data() as PlatformSettings) };
    }
  } catch {
    // Fallback to defaults if platform settings doc has not been created yet
  }

  const provider = detectAuthProvider(firebaseUser);
  const displayName =
    (firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Learner').slice(0, 120);

  for (let attempt = 0; attempt < 10; attempt += 1) {
    const candidatePublicId = await allocateUniquePublicId(async (candidate) => {
      const lockSnap = await getDoc(doc(db, 'publicIds', candidate));
      return lockSnap.exists();
    });

    try {
      const createdProfile = await runTransaction(db, async (tx) => {
        const currentUserSnap = await tx.get(userRef);
        if (currentUserSnap.exists()) {
          return currentUserSnap.data() as UserProfile;
        }

        const publicIdRef = doc(db, 'publicIds', candidatePublicId);
        const publicIdSnap = await tx.get(publicIdRef);
        if (publicIdSnap.exists()) {
          throw new Error('PUBLIC_ID_COLLISION');
        }

        const counterRef = doc(db, 'counters', 'registration');
        const counterSnap = await tx.get(counterRef);
        const currentCount = counterSnap.exists()
          ? Number(counterSnap.data().count || 0)
          : 0;
        const nextRegistrationNumber = currentCount + 1;

        const promo = calculateRegistrationPromotion(
          nextRegistrationNumber,
          settings,
          new Date()
        );

        if (counterSnap.exists()) {
          tx.update(counterRef, {
            count: nextRegistrationNumber,
            updatedAt: serverTimestamp(),
          });
        } else {
          tx.set(counterRef, {
            count: nextRegistrationNumber,
            updatedAt: serverTimestamp(),
          });
        }

        tx.set(publicIdRef, {
          publicId: candidatePublicId,
          uid: firebaseUser.uid,
          createdAt: serverTimestamp(),
        });

        const profilePayload: UserProfile = {
          uid: firebaseUser.uid,
          publicId: candidatePublicId,
          email: firebaseUser.email || '',
          displayName,
          photoURL: firebaseUser.photoURL || '',
          provider,
          preferredLanguage,
          theme,
          role: 'user',
          plan: promo.plan,
          planSource: promo.planSource,
          registrationNumber: nextRegistrationNumber,
          planStartedAt: promo.planStartedAt,
          planExpiresAt: promo.planExpiresAt,
          voiceMinutesUsed: 0,
          booksCount: 0,
          currentStreak: 0,
          longestStreak: 0,
          lastMasteryDate: null,
          streakHistoryDates: [],
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };

        tx.set(userRef, profilePayload);

        if (promo.plan === 'pro') {
          const logId = `promo_${firebaseUser.uid}_${Date.now()}`;
          tx.set(doc(db, 'subscriptionLogs', logId), {
            logId,
            targetUid: firebaseUser.uid,
            targetPublicId: candidatePublicId,
            action: 'promo_grant',
            plan: 'pro',
            durationDays: promo.monthsGranted * 30,
            actorUid: firebaseUser.uid,
            note: `Registration #${nextRegistrationNumber} (${promo.planSource})`,
            createdAt: serverTimestamp(),
          });
        }

        return profilePayload;
      });

      return createdProfile;
    } catch (error) {
      if (error instanceof Error && error.message === 'PUBLIC_ID_COLLISION') {
        continue;
      }
      handleFirestoreError(error, OperationType.WRITE, `users/${firebaseUser.uid}`);
    }
  }

  throw new Error('Unable to reserve a unique 12-digit public ID.');
}

export function subscribeUserProfile(
  uid: string,
  onData: (profile: UserProfile | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const ref = doc(db, 'users', uid);
  return onSnapshot(
    ref,
    (snap) => {
      onData(snap.exists() ? (snap.data() as UserProfile) : null);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, `users/${uid}`);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function updateUserPreferences(
  uid: string,
  updates: Partial<
    Pick<
      UserProfile,
      'preferredLanguage' | 'theme' | 'displayName' | 'dailyGoalType' | 'dailyGoalTarget'
    >
  >
): Promise<void> {
  const path = `users/${uid}`;
  const sanitized: Record<string, unknown> = { ...updates };
  if (sanitized.dailyGoalType !== undefined && sanitized.dailyGoalType !== 'minutes' && sanitized.dailyGoalType !== 'topics') {
    delete sanitized.dailyGoalType;
  }
  if (sanitized.dailyGoalTarget !== undefined) {
    const num = Math.round(Number(sanitized.dailyGoalTarget));
    if (!Number.isFinite(num)) {
      delete sanitized.dailyGoalTarget;
    } else {
      sanitized.dailyGoalTarget = Math.max(1, Math.min(600, num));
    }
  }
  try {
    await updateDoc(doc(db, 'users', uid), {
      ...sanitized,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function recordUserMasteryStreak(uid: string): Promise<StreakState> {
  const userRef = doc(db, 'users', uid);
  const todayKey = toLocalDateKey(new Date());
  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(userRef);
      if (!snap.exists()) {
        return recordMasteryCompletion(null, todayKey);
      }
      const data = snap.data() as UserProfile;
      const nextStreak = recordMasteryCompletion(
        {
          currentStreak: data.currentStreak,
          longestStreak: data.longestStreak,
          lastMasteryDate: data.lastMasteryDate,
          streakHistoryDates: data.streakHistoryDates,
        },
        todayKey
      );
      tx.update(userRef, {
        currentStreak: nextStreak.currentStreak,
        longestStreak: nextStreak.longestStreak,
        lastMasteryDate: nextStreak.lastMasteryDate,
        streakHistoryDates: nextStreak.streakHistoryDates,
        updatedAt: serverTimestamp(),
      });
      return nextStreak;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }
}

export function subscribePlatformSettings(
  onData: (settings: PlatformSettings) => void
): Unsubscribe {
  return onSnapshot(
    doc(db, 'settings', 'platform'),
    (snap) => {
      if (snap.exists()) {
        const merged = { ...DEFAULT_PLATFORM_SETTINGS, ...(snap.data() as PlatformSettings) };
        merged.passingMasteryPercent = clampPassingMasteryPercent(merged.passingMasteryPercent);
        onData(merged);
      } else {
        onData(DEFAULT_PLATFORM_SETTINGS);
      }
    },
    () => {
      onData(DEFAULT_PLATFORM_SETTINGS);
    }
  );
}

export async function savePlatformSettings(settings: PlatformSettings): Promise<void> {
  const path = 'settings/platform';
  try {
    await setDoc(doc(db, 'settings', 'platform'), {
      ...settings,
      passingMasteryPercent: clampPassingMasteryPercent(settings.passingMasteryPercent),
      telegramUsername: settings.telegramUsername.replace(/^@+/, '').trim(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function submitProContactRequest(
  profile: UserProfile,
  requestedPlan: 'pro_monthly' | 'pro_yearly',
  message: string
): Promise<ContactRequest> {
  const requestId = `req_${profile.uid}_${Date.now()}`;
  const payload: ContactRequest = {
    requestId,
    ownerId: profile.uid,
    publicId: profile.publicId,
    userEmail: profile.email || '',
    userName: profile.displayName,
    requestedPlan,
    message: message.slice(0, 1000),
    status: 'pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'contactRequests', requestId), payload);
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `contactRequests/${requestId}`);
  }
}

export async function checkIsAdminUser(uid: string, email?: string | null): Promise<boolean> {
  if (isBootstrapAdminEmail(email)) {
    try {
      const adminRef = doc(db, 'admins', uid);
      const snap = await getDoc(adminRef);
      if (!snap.exists()) {
        await setDoc(adminRef, {
          uid,
          email: email || 'shovqiddinovazizbek8@gmail.com',
          createdAt: serverTimestamp(),
        });
      }
    } catch {
      // Bootstrap email check in firestore.rules already grants super admin access
    }
    return true;
  }
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function findUserByPublicId(publicId: string): Promise<UserProfile | null> {
  const trimmed = publicId.trim();
  if (!isValidPublicId(trimmed)) return null;
  try {
    const q = query(collection(db, 'users'), where('publicId', '==', trimmed), limit(1));
    const snaps = await getDocs(q);
    if (snaps.empty) return null;
    return snaps.docs[0].data() as UserProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function listRecentUsers(maxRows = 25): Promise<UserProfile[]> {
  try {
    const q = query(collection(db, 'users'), orderBy('registrationNumber', 'asc'), limit(maxRows));
    const snaps = await getDocs(q);
    return snaps.docs.map((d) => d.data() as UserProfile);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function adminAssignPlan(params: {
  actorUid: string;
  targetUser: UserProfile;
  plan: PlanTier;
  durationDays: number;
  action: 'assign_pro' | 'assign_free' | 'extend' | 'revoke';
  note?: string;
}): Promise<void> {
  const { actorUid, targetUser, plan, durationDays, action, note = '' } = params;
  const now = new Date();
  let nextStart = now.toISOString();
  let nextExpiry: string | null = null;

  if (plan === 'pro') {
    const baseTime =
      action === 'extend' && targetUser.planExpiresAt
        ? Math.max(now.getTime(), new Date(targetUser.planExpiresAt).getTime())
        : now.getTime();
    nextStart = targetUser.planStartedAt || now.toISOString();
    nextExpiry = new Date(baseTime + durationDays * 24 * 60 * 60 * 1000).toISOString();
  }

  try {
    await updateDoc(doc(db, 'users', targetUser.uid), {
      plan,
      planSource: plan === 'pro' ? 'admin_grant' : 'free',
      planStartedAt: nextStart,
      planExpiresAt: nextExpiry,
      updatedAt: serverTimestamp(),
    });

    const logId = `adm_${targetUser.uid}_${Date.now()}`;
    await setDoc(doc(db, 'subscriptionLogs', logId), {
      logId,
      targetUid: targetUser.uid,
      targetPublicId: targetUser.publicId,
      action,
      plan,
      durationDays: plan === 'pro' ? durationDays : 0,
      actorUid,
      note: note.slice(0, 400),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${targetUser.uid}`);
  }
}

export async function listContactRequestsForAdmin(): Promise<ContactRequest[]> {
  try {
    const q = query(collection(db, 'contactRequests'), orderBy('createdAt', 'desc'), limit(50));
    const snaps = await getDocs(q);
    return snaps.docs.map((d) => d.data() as ContactRequest);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'contactRequests');
  }
}

export async function updateContactRequestStatus(
  requestId: string,
  status: 'approved' | 'rejected'
): Promise<void> {
  try {
    await updateDoc(doc(db, 'contactRequests', requestId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `contactRequests/${requestId}`);
  }
}

export async function listSubscriptionLogs(): Promise<SubscriptionLog[]> {
  try {
    const q = query(collection(db, 'subscriptionLogs'), orderBy('createdAt', 'desc'), limit(50));
    const snaps = await getDocs(q);
    return snaps.docs.map((d) => d.data() as SubscriptionLog);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'subscriptionLogs');
  }
}
