export type AppLanguage = 'uz-latn' | 'uz-cyrl' | 'ru' | 'en';
export type ThemeMode = 'light' | 'dark' | 'system';
export type EducationLevel = 'school' | 'lyceum' | 'university';
export type PersonaState = 'early_patient' | 'focused_diagnostic' | 'firm_concise';
export type AvatarExpression = 'warm' | 'attentive' | 'strict' | 'pleased';
export type AuthProviderType = 'google' | 'apple';
export type PlanTier = 'free' | 'pro';
export type PlanSource = 'free' | 'promo_top100' | 'promo_top500' | 'admin_grant';
export type TutorVoiceName = 'Charon' | 'Kore' | 'Puck' | 'Fenrir' | 'Zephyr';
export type DailyGoalType = 'minutes' | 'topics';

export interface DailyLearningGoal {
  type: DailyGoalType;
  target: number;
}

export interface UserProfile {
  uid: string;
  publicId: string;
  email: string;
  displayName: string;
  photoURL: string;
  provider: AuthProviderType;
  preferredLanguage: AppLanguage;
  theme: ThemeMode;
  role: 'user' | 'admin';
  plan: PlanTier;
  planSource: PlanSource;
  registrationNumber: number;
  planStartedAt?: string;
  planExpiresAt?: string | null;
  voiceMinutesUsed: number;
  booksCount: number;
  currentStreak?: number;
  longestStreak?: number;
  lastMasteryDate?: string | null;
  streakHistoryDates?: string[];
  dailyGoalType?: DailyGoalType;
  dailyGoalTarget?: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BookTopic {
  topicId: string;
  title: string;
  summary: string;
  excerpt: string;
  keyTerms: string[];
  formulas: string[];
  examples: string[];
  pageRange?: string;
}

export interface BookChapter {
  chapterId: string;
  title: string;
  topics: BookTopic[];
}

export interface BookRecord {
  bookId: string;
  ownerId: string;
  title: string;
  author: string;
  language: string;
  inferredLevel: EducationLevel;
  fileName: string;
  mimeType: string;
  fileSize: number;
  storagePath: string;
  downloadUrl: string;
  processingStatus: 'uploading' | 'extracting' | 'ready' | 'error';
  processingError?: string;
  extractedText: string;
  summary: string;
  pageCount: number;
  chapters: BookChapter[];
  lastTopicId?: string;
  masteryAverage?: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MasteryPillars {
  concept: number;
  examples: number;
  independent: number;
  application: number;
}

export interface LessonMessage {
  id: string;
  role: 'tutor' | 'student';
  text: string;
  timestamp: string;
  personaState?: PersonaState;
  isVoice?: boolean;
}

export interface LessonSession {
  lessonId: string;
  ownerId: string;
  bookId: string;
  topicId: string;
  topicTitle: string;
  inferredLevel: EducationLevel;
  language: AppLanguage;
  masteryScore: number;
  pillars: MasteryPillars;
  unlockedNext: boolean;
  weakSkills: string[];
  mistakeCount: number;
  avoidanceCount: number;
  personaState: PersonaState;
  messages: LessonMessage[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LessonNote {
  noteId: string;
  ownerId: string;
  bookId: string;
  bookTitle: string;
  topicId: string;
  topicTitle: string;
  language: AppLanguage;
  keyConcepts: string[];
  definitions: string[];
  formulas: string[];
  examples: string[];
  commonMistakes: string[];
  recap: string;
  masteryAtSave: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PlatformFeatureFlags {
  voiceTutor: boolean;
  ocrExtraction: boolean;
  notesExport: boolean;
  appleSignInEnabled: boolean;
}

export interface PlatformSettings {
  proMonthlyPriceUsd: number;
  proYearlyPriceUsd: number;
  freeMaxBooks: number;
  freeMaxVoiceMinutes: number;
  proMaxBooks: number;
  proMaxVoiceMinutes: number;
  promoEnabled: boolean;
  promoTop100Months: number;
  promoNext400Months: number;
  passingMasteryPercent?: number;
  telegramUsername: string;
  featureFlags: PlatformFeatureFlags;
  updatedAt?: unknown;
}

export interface ContactRequest {
  requestId: string;
  ownerId: string;
  publicId: string;
  userEmail: string;
  userName: string;
  requestedPlan: 'pro_monthly' | 'pro_yearly';
  message: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SubscriptionLog {
  logId: string;
  targetUid: string;
  targetPublicId: string;
  action: 'promo_grant' | 'assign_pro' | 'assign_free' | 'extend' | 'revoke';
  plan: PlanTier;
  durationDays: number;
  actorUid: string;
  note: string;
  createdAt?: unknown;
}

export type ReminderDeliveryMode = 'fcm' | 'browser_push' | 'none';

export interface StudyReminderSubscription {
  uid: string;
  enabled: boolean;
  preferredTime: string;
  timezone: string;
  language: AppLanguage;
  fcmToken?: string;
  deliveryMode: ReminderDeliveryMode;
  lastReminderTitle?: string;
  lastReminderBody?: string;
  lastSentDateKey?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

