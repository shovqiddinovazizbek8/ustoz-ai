import type { AppLanguage } from '../types';

export const LANGUAGE_OPTIONS: Array<{
  code: AppLanguage;
  label: string;
  shortLabel: string;
}> = [
  { code: 'uz-latn', label: "O'zbekcha (Lotin)", shortLabel: 'UZ' },
  { code: 'uz-cyrl', label: 'Ўзбекча (Кирилл)', shortLabel: 'ЎЗ' },
  { code: 'ru', label: 'Русский', shortLabel: 'RU' },
  { code: 'en', label: 'English', shortLabel: 'EN' },
];

export interface TranslationDictionary {
  brandName: string;
  tagline: string;
  navHome: string;
  navBooks: string;
  navLessons: string;
  navProfile: string;
  navAdmin: string;
  signInTitle: string;
  signInSubtitle: string;
  signInGoogle: string;
  signInApple: string;
  signOut: string;
  demoPreviewBtn: string;
  demoPreviewBadge: string;
  appleSetupHint: string;
  themeLabel: string;
  themeLight: string;
  themeDark: string;
  themeSystem: string;
  languageLabel: string;
  heroHeading: string;
  heroBody: string;
  ctaUploadBook: string;
  ctaContinueLesson: string;
  ctaStartVoice: string;
  ctaBrowseBooks: string;
  promoBannerTitle: string;
  promoBannerBody: string;
  recentBooksTitle: string;
  noBooksYet: string;
  uploadFirstBook: string;
  booksTitle: string;
  booksSubtitle: string;
  searchBooksPlaceholder: string;
  uploadDropLabel: string;
  uploadFormatsHint: string;
  uploadingStatus: string;
  extractingStatus: string;
  readyStatus: string;
  errorStatus: string;
  levelSchool: string;
  levelLyceum: string;
  levelUniversity: string;
  inferredLevelLabel: string;
  topicsLabel: string;
  resumeLesson: string;
  replaceFile: string;
  deleteBook: string;
  confirmDeleteBook: string;
  lessonSelectBookFirst: string;
  lessonTitle: string;
  masteryTitle: string;
  masteryUnlockRule: string;
  masteryUnlocked: string;
  masteryLocked: string;
  weakSkillsTitle: string;
  noWeakSkills: string;
  pillarConcept: string;
  pillarExamples: string;
  pillarIndependent: string;
  pillarApplication: string;
  personaPatient: string;
  personaDiagnostic: string;
  personaFirm: string;
  tutorThinking: string;
  tutorListening: string;
  tutorSpeaking: string;
  tutorIdle: string;
  voiceStart: string;
  voiceStop: string;
  voiceMute: string;
  voiceUnmute: string;
  voiceInterrupt: string;
  voiceRepeat: string;
  switchToText: string;
  micPermissionError: string;
  messagePlaceholder: string;
  sendBtn: string;
  generateNotesBtn: string;
  savedNotesTab: string;
  lessonChatTab: string;
  noteConcepts: string;
  noteDefinitions: string;
  noteFormulas: string;
  noteExamples: string;
  noteMistakes: string;
  noteRecap: string;
  noNotesYet: string;
  profileTitle: string;
  publicIdLabel: string;
  copyId: string;
  copiedId: string;
  accountInfoTitle: string;
  currentPlanLabel: string;
  planFree: string;
  planPro: string;
  promoStatusLabel: string;
  promoTop100Desc: string;
  promoNext400Desc: string;
  promoStandardDesc: string;
  planExpiresLabel: string;
  plansCompareTitle: string;
  freePlanDesc: string;
  proPlanDesc: string;
  requestProTitle: string;
  requestProSubtitle: string;
  selectBillingPeriod: string;
  monthlyLabel: string;
  yearlyLabel: string;
  requestNotePlaceholder: string;
  submitProRequest: string;
  proRequestSent: string;
  openTelegramBtn: string;
  telegramNotConfigured: string;
  adminTitle: string;
  adminSearchPlaceholder: string;
  adminSearchBtn: string;
  adminUserNotFound: string;
  adminAssignPro: string;
  adminAssignFree: string;
  adminExtendDays: string;
  adminRevoke: string;
  adminSettingsTitle: string;
  adminSaveSettings: string;
  adminSettingsSaved: string;
  adminRequestsTitle: string;
  adminApprove: string;
  adminReject: string;
  adminLogsTitle: string;
  adminTelegramLabel: string;
  streakTitle: string;
  streakDaysUnit: string;
  streakBestLabel: string;
  streakCompletedToday: string;
  streakAtRisk: string;
  streakStartHint: string;
  streakLast7Days: string;
  unlimitedBooksLabel: string;
  superAdminLabel: string;
  schoolLibraryBadge: string;
  allGradesLabel: string;
  allSubjectsLabel: string;
  gradeSuffix: string;
  progressChartsTitle: string;
  progressChartsSubtitle: string;
  chartRange7d: string;
  chartRange14d: string;
  chartRange30d: string;
  kpiAvgMastery: string;
  kpiActiveDays: string;
  kpiTopicsMastered: string;
  chartMasteryOverTimeTitle: string;
  chartMasteryOverTimeDesc: string;
  chartFrequencyTitle: string;
  chartFrequencyDesc: string;
  chartTopicCompletionTitle: string;
  chartTopicCompletionDesc: string;
  chartMasteryTargetLabel: string;
  chartSessionsLabel: string;
  chartInteractionsLabel: string;
  chartStatusMastered: string;
  chartStatusInProgress: string;
  chartStatusNotStarted: string;
  chartEmptyTitle: string;
  chartEmptyBody: string;
  listenTutorBtn: string;
  stopAudioBtn: string;
  autoSpeakLabel: string;
  micUnavailableNotice: string;
  practiceLevelLabel: string;
  topicSelectorLabel: string;
  skipTopicBtn: string;
  freePracticeOn: string;
  freePracticeOff: string;
  voiceSettingsBtn: string;
  voiceSettingsTitle: string;
  voiceSettingsSubtitle: string;
  voiceAutoPlayTitle: string;
  voiceAutoPlayDesc: string;
  voiceModelLabel: string;
  voiceModelHint: string;
  voicePreviewBtn: string;
  voicePreviewingBtn: string;
  voiceSelectedLabel: string;
  voiceDoneBtn: string;
  bookSelectorLabel: string;
  exportPdfBtn: string;
  exportingPdfBtn: string;
  pdfTopicSummaryTitle: string;
  pdfKeyTermsTitle: string;
  pdfSavedNotesTitle: string;
  pdfDiscussionTitle: string;
  pdfStudentLabel: string;
  pdfTutorLabel: string;
  pdfExportedAtLabel: string;
  pdfPageLabel: string;
  dailyGoalTitle: string;
  dailyGoalSubtitle: string;
  dailyGoalTypeLabel: string;
  dailyGoalTypeMinutes: string;
  dailyGoalTypeTopics: string;
  dailyGoalTargetLabel: string;
  dailyGoalMinutesUnit: string;
  dailyGoalTopicsUnit: string;
  dailyGoalSaveBtn: string;
  dailyGoalSavedBadge: string;
  dailyGoalTodayProgress: string;
  dailyGoalCompletedLabel: string;
  dailyGoalRemainingLabel: string;
  dailyGoalChartTitle: string;
  dailyGoalChartDesc: string;
  dailyGoalTargetLineLabel: string;
  dailyGoalHitDaysLabel: string;
  personalBooksLabel: string;
  personalBooksBadge: string;
  personalBooksEmpty: string;
  srsTitle: string;
  srsSubtitle: string;
  srsDueTodayLabel: string;
  srsOverdueLabel: string;
  srsUpcomingLabel: string;
  srsAvgRetentionLabel: string;
  srsIntervalLabel: string;
  srsRetentionLabel: string;
  srsReviewNowBtn: string;
  srsActiveTopicBadge: string;
  srsSnoozeBtn: string;
  srsStatusDueToday: string;
  srsDaysSuffix: string;
  srsUpcomingBadge: string;
  srsReasonLowMastery: string;
  srsReasonWeakSkills: string;
  srsReasonRetention: string;
  srsReasonScheduled: string;
  srsEmptyTitle: string;
  srsEmptyBody: string;
  voiceCommandsBtn: string;
  voiceCommandsTitle: string;
  voiceCommandsSubtitle: string;
  voiceCommandsFlowTitle: string;
  voiceCommandsStep1Title: string;
  voiceCommandsStep1Desc: string;
  voiceCommandsStep2Title: string;
  voiceCommandsStep2Desc: string;
  voiceCommandsStep3Title: string;
  voiceCommandsStep3Desc: string;
  voiceCommandsFilterAll: string;
  voiceCommandsCatNavigation: string;
  voiceCommandsCatStudy: string;
  voiceCommandsCatControls: string;
  voiceCommandsSayLabel: string;
  voiceCommandsTryBtn: string;
  voiceCommandsLiveOnlyHint: string;
  voiceCommandsTip: string;
  peerTitle: string;
  peerSubtitle: string;
  peerYourAvgLabel: string;
  peerOthersAvgLabel: string;
  peerDifferenceLabel: string;
  peerBooksComparedLabel: string;
  peerStudentsUnit: string;
  peerStandingAhead: string;
  peerStandingOnPar: string;
  peerStandingBehind: string;
  peerStandingNoPeers: string;
  peerYouBarLabel: string;
  peerOthersBarLabel: string;
  peerEmptyTitle: string;
  peerEmptyBody: string;
  searchMatchesCountLabel: string;
  searchMatchedTopicsLabel: string;
  searchClearBtn: string;
  onlineImportTabUpload: string;
  onlineImportTabWeb: string;
  onlineSearchTitle: string;
  onlineSearchPlaceholder: string;
  onlineSearchBtn: string;
  onlineSearchingBtn: string;
  onlineUrlLabel: string;
  onlineUrlPlaceholder: string;
  onlineImportBtn: string;
  onlineImportingBtn: string;
  onlineSaveToLibraryBtn: string;
  onlineDownloadFileBtn: string;
  onlineNoResults: string;
  onlineEmptyHint: string;
  onlineImportedSuccess: string;
  flashcardsTab: string;
  flashcardsTitle: string;
  flashcardsSubtitle: string;
  flashcardChapterLabel: string;
  flashcardFrontLabel: string;
  flashcardBackLabel: string;
  flashcardFlipBtn: string;
  flashcardKnownBtn: string;
  flashcardAgainBtn: string;
  flashcardPrevBtn: string;
  flashcardNextBtn: string;
  flashcardShuffleBtn: string;
  flashcardResetBtn: string;
  flashcardAiRefreshBtn: string;
  flashcardAiRefreshingBtn: string;
  flashcardFilterAll: string;
  flashcardFilterReview: string;
  flashcardEmpty: string;
  flashcardCompleteTitle: string;
  flashcardCompleteBody: string;
  flashcardKnownCountLabel: string;
  flashcardListenBtn: string;
  flashcardReturnLessonBtn: string;
  reminderTitle: string;
  reminderSubtitle: string;
  reminderEnableBtn: string;
  reminderDisableBtn: string;
  reminderTimeLabel: string;
  reminderTestBtn: string;
  reminderSendingBtn: string;
  reminderPreviewLabel: string;
  reminderStatusFcm: string;
  reminderStatusBrowser: string;
  reminderStatusBlocked: string;
  reminderStatusOff: string;
  reminderVapidHint: string;
  reminderOpenTopicBtn: string;
  reminderToastDismiss: string;
  reminderSentFcmFeedback: string;
  reminderSentBrowserFeedback: string;
  reminderPermissionDenied: string;
  adminPassingScoreLabel: string;
  adminPassingScoreHint: string;
}

const EN: TranslationDictionary = {
  brandName: 'Ustoz AI',
  tagline: 'Sizning shaxsiy AI ustozingiz',
  navHome: 'Home',
  navBooks: 'My Books',
  navLessons: 'Lessons',
  navProfile: 'Profile',
  navAdmin: 'Admin',
  signInTitle: 'Sign in to Ustoz AI',
  signInSubtitle: 'Learn directly from your uploaded textbooks with step-by-step mastery checks.',
  signInGoogle: 'Continue with Google',
  signInApple: 'Continue with Apple ID',
  signOut: 'Sign out',
  demoPreviewBtn: 'Preview offline sample workspace',
  demoPreviewBadge: 'Offline Sample Preview (not synced to cloud)',
  appleSetupHint: 'Apple Sign-In requires enabling the Apple provider in Firebase Console Authentication settings.',
  themeLabel: 'Appearance',
  themeLight: 'Light',
  themeDark: 'Dark',
  themeSystem: 'System',
  languageLabel: 'Language',
  heroHeading: 'Master every chapter of your own textbooks.',
  heroBody: 'Upload PDFs or page photos. Ustoz AI infers the academic level, teaches using your book’s exact definitions and formulas, and unlocks the next topic only at 95% mastery.',
  ctaUploadBook: 'Upload Book',
  ctaContinueLesson: 'Continue Lesson',
  ctaStartVoice: 'Start Voice Tutor',
  ctaBrowseBooks: 'Open My Books',
  promoBannerTitle: 'First 500 Users Promotion',
  promoBannerBody: 'First 100 registered learners receive 12 months of Pro free. The next 400 receive 1 month of Pro free.',
  recentBooksTitle: 'Your Saved Textbooks',
  noBooksYet: 'No textbooks uploaded yet.',
  uploadFirstBook: 'Upload your first PDF or page photo to begin.',
  booksTitle: 'My Books',
  booksSubtitle: 'Private personal textbook library with automatic OCR and chapter extraction.',
  searchBooksPlaceholder: 'Search by title, author, or topic...',
  uploadDropLabel: 'Upload PDF textbook or page photo',
  uploadFormatsHint: 'Supports PDF, PNG, JPG, and WEBP up to 1 GB. Fast parallel streaming & OCR.',
  uploadingStatus: 'Uploading to private storage...',
  extractingStatus: 'Extracting text & chapters (OCR)...',
  readyStatus: 'Ready',
  errorStatus: 'Failed',
  levelSchool: 'School',
  levelLyceum: 'Lyceum',
  levelUniversity: 'University',
  inferredLevelLabel: 'Inferred Level',
  topicsLabel: 'Topics',
  resumeLesson: 'Open Lesson',
  replaceFile: 'Replace File',
  deleteBook: 'Delete',
  confirmDeleteBook: 'Delete this textbook and its extracted data?',
  lessonSelectBookFirst: 'Select a textbook and topic from My Books to begin a lesson.',
  lessonTitle: 'Interactive Lesson',
  masteryTitle: 'Topic Mastery Gate',
  masteryUnlockRule: '95% mastery required to unlock the next topic',
  masteryUnlocked: 'Unlocked (95%+ achieved)',
  masteryLocked: 'Locked below 95%',
  weakSkillsTitle: 'Focus Areas',
  noWeakSkills: 'No weak skills flagged yet.',
  pillarConcept: 'Concept Understanding',
  pillarExamples: 'New Examples',
  pillarIndependent: 'Independent Answers',
  pillarApplication: 'Application',
  personaPatient: 'Patient & Encouraging',
  personaDiagnostic: 'Focused & Diagnostic',
  personaFirm: 'Strict & Disciplined',
  tutorThinking: 'Analyzing textbook & response...',
  tutorListening: 'Listening to you...',
  tutorSpeaking: 'Speaking...',
  tutorIdle: 'Ready for your answer',
  voiceStart: 'Start Voice',
  voiceStop: 'Stop Voice',
  voiceMute: 'Mute',
  voiceUnmute: 'Unmute',
  voiceInterrupt: 'Interrupt',
  voiceRepeat: 'Repeat',
  switchToText: 'Text Mode',
  micPermissionError: 'Microphone permission denied or unavailable. Continuing in text mode.',
  messagePlaceholder: 'Write your answer, ask for another example, or explain in your own words...',
  sendBtn: 'Send',
  generateNotesBtn: 'Save Lesson Notes',
  savedNotesTab: 'Saved Notes',
  lessonChatTab: 'Tutor Session',
  noteConcepts: 'Key Concepts',
  noteDefinitions: 'Definitions',
  noteFormulas: 'Formulas',
  noteExamples: 'Examples',
  noteMistakes: 'Common Mistakes',
  noteRecap: 'Short Recap',
  noNotesYet: 'No saved notes for this topic yet. Click Save Lesson Notes after practicing.',
  profileTitle: 'Profile & Subscription',
  publicIdLabel: 'Permanent 12-Digit Public ID',
  copyId: 'Copy ID',
  copiedId: 'Copied',
  accountInfoTitle: 'Account Details',
  currentPlanLabel: 'Current Plan',
  planFree: 'FREE',
  planPro: 'PRO',
  promoStatusLabel: 'Registration Promotion',
  promoTop100Desc: 'Top 100 Early Adopter — 12 months Pro free',
  promoNext400Desc: 'Top 500 Early Adopter — 1 month Pro free',
  promoStandardDesc: 'Standard registration plan',
  planExpiresLabel: 'Valid until',
  plansCompareTitle: 'Available Plans',
  freePlanDesc: 'Private library, adaptive tutoring, 95% mastery gate, basic voice & notes.',
  proPlanDesc: 'Expanded library, extended live voice tutoring, full history & advanced analysis.',
  requestProTitle: 'Upgrade to Pro',
  requestProSubtitle: 'Submit a Pro request with your 12-digit ID or message our administrator on Telegram.',
  selectBillingPeriod: 'Select plan duration',
  monthlyLabel: 'Monthly',
  yearlyLabel: 'Yearly',
  requestNotePlaceholder: 'Optional note for the administrator...',
  submitProRequest: 'Submit Pro Request',
  proRequestSent: 'Pro upgrade request submitted to administrator.',
  openTelegramBtn: 'Contact on Telegram',
  telegramNotConfigured: 'Telegram contact is not yet configured by the Super Admin.',
  adminTitle: 'Super Admin Console',
  adminSearchPlaceholder: 'Search user by 12-digit public ID...',
  adminSearchBtn: 'Search',
  adminUserNotFound: 'No user found with that 12-digit ID.',
  adminAssignPro: 'Assign Pro',
  adminAssignFree: 'Set Free',
  adminExtendDays: 'Extend (days)',
  adminRevoke: 'Revoke Pro',
  adminSettingsTitle: 'Platform Settings & Pricing',
  adminSaveSettings: 'Save Settings',
  adminSettingsSaved: 'Platform settings updated.',
  adminRequestsTitle: 'Pro Upgrade Requests',
  adminApprove: 'Approve',
  adminReject: 'Reject',
  adminLogsTitle: 'Subscription Audit History',
  adminTelegramLabel: 'Admin Telegram Username (without @)',
  streakTitle: 'Daily Mastery Streak',
  streakDaysUnit: 'days',
  streakBestLabel: 'Best',
  streakCompletedToday: 'Today’s 95%+ mastery goal completed',
  streakAtRisk: 'Reach 95%+ on a topic today to keep your streak',
  streakStartHint: 'Reach 95%+ mastery on any topic to start your daily streak',
  streakLast7Days: 'Last 7 days',
  unlimitedBooksLabel: 'Unlimited books',
  superAdminLabel: 'Super Admin',
  schoolLibraryBadge: 'School Curriculum',
  allGradesLabel: 'All grades',
  allSubjectsLabel: 'All subjects',
  gradeSuffix: 'Grade',
  progressChartsTitle: 'Progress Charts',
  progressChartsSubtitle: 'Visual breakdown of mastery progression, study cadence, and topic completion.',
  chartRange7d: '7D',
  chartRange14d: '14D',
  chartRange30d: '30D',
  kpiAvgMastery: 'Avg. Mastery',
  kpiActiveDays: 'Active Study Days',
  kpiTopicsMastered: 'Topics Mastered (95%+)',
  chartMasteryOverTimeTitle: 'Mastery Progress Over Time',
  chartMasteryOverTimeDesc: 'Cumulative mastery trajectory toward the 95% topic unlock threshold',
  chartFrequencyTitle: 'Lesson Frequency',
  chartFrequencyDesc: 'Daily practiced sessions and tutor responses',
  chartTopicCompletionTitle: 'Topic Completion Rates',
  chartTopicCompletionDesc: 'Topics mastered (95%+), in progress, and remaining across your active books',
  chartMasteryTargetLabel: '95% gate',
  chartSessionsLabel: 'Sessions',
  chartInteractionsLabel: 'Turns',
  chartStatusMastered: 'Mastered',
  chartStatusInProgress: 'In progress',
  chartStatusNotStarted: 'Not started',
  chartEmptyTitle: 'No lesson activity recorded yet',
  chartEmptyBody: 'Complete a tutor session on any textbook topic to see your charts update here.',
  listenTutorBtn: 'Listen',
  stopAudioBtn: 'Stop audio',
  autoSpeakLabel: 'Auto-read tutor voice',
  micUnavailableNotice: 'Microphone unavailable — live audio tutor is running in listen + text mode.',
  practiceLevelLabel: 'Practice Level',
  topicSelectorLabel: 'Select Topic',
  skipTopicBtn: 'Skip to next topic',
  freePracticeOn: 'Free topic selection: ON',
  freePracticeOff: 'Free topic selection: OFF',
  voiceSettingsBtn: 'Voice Settings',
  voiceSettingsTitle: 'Voice Settings',
  voiceSettingsSubtitle: 'Control automatic text-to-speech playback and choose your tutor’s AI voice model.',
  voiceAutoPlayTitle: 'Text-to-speech auto-play',
  voiceAutoPlayDesc: 'Automatically read each new tutor reply aloud when received.',
  voiceModelLabel: 'Tutor AI Voice Model',
  voiceModelHint: 'Applies to both lesson text-to-speech and live voice conversations.',
  voicePreviewBtn: 'Preview',
  voicePreviewingBtn: 'Playing',
  voiceSelectedLabel: 'Selected',
  voiceDoneBtn: 'Done',
  bookSelectorLabel: 'Select Book',
  exportPdfBtn: 'Export PDF',
  exportingPdfBtn: 'Exporting...',
  pdfTopicSummaryTitle: 'Topic Summary',
  pdfKeyTermsTitle: 'Key Terms',
  pdfSavedNotesTitle: 'Saved Lesson Notes',
  pdfDiscussionTitle: 'Lesson Discussion',
  pdfStudentLabel: 'Student',
  pdfTutorLabel: 'Ustoz AI',
  pdfExportedAtLabel: 'Exported for offline study',
  pdfPageLabel: 'Page',
  dailyGoalTitle: 'Daily Learning Goal',
  dailyGoalSubtitle: 'Set a daily study target and track your consistency over the last 14 days.',
  dailyGoalTypeLabel: 'Goal Type',
  dailyGoalTypeMinutes: 'Minutes / day',
  dailyGoalTypeTopics: 'Topics / day',
  dailyGoalTargetLabel: 'Daily Target',
  dailyGoalMinutesUnit: 'min',
  dailyGoalTopicsUnit: 'topics',
  dailyGoalSaveBtn: 'Save Goal',
  dailyGoalSavedBadge: 'Saved',
  dailyGoalTodayProgress: 'Today’s Progress',
  dailyGoalCompletedLabel: 'Daily goal reached!',
  dailyGoalRemainingLabel: 'remaining today',
  dailyGoalChartTitle: 'Daily Goal Attainment (14 Days)',
  dailyGoalChartDesc: 'Daily study progress compared against your active target',
  dailyGoalTargetLineLabel: 'Daily target',
  dailyGoalHitDaysLabel: 'Goal days hit',
  personalBooksLabel: 'Personal',
  personalBooksBadge: 'Personal book',
  personalBooksEmpty: 'No personal books uploaded yet.',
  srsTitle: 'Daily Spaced Repetition',
  srsSubtitle: 'Recommended topics to review today based on your mastery history and retention curve.',
  srsDueTodayLabel: 'Due today',
  srsOverdueLabel: 'Overdue',
  srsUpcomingLabel: 'Upcoming',
  srsAvgRetentionLabel: 'Avg retention',
  srsIntervalLabel: 'Interval',
  srsRetentionLabel: 'Retention',
  srsReviewNowBtn: 'Review',
  srsActiveTopicBadge: 'Studying',
  srsSnoozeBtn: 'Done today',
  srsStatusDueToday: 'Due today',
  srsDaysSuffix: 'd',
  srsUpcomingBadge: 'Next',
  srsReasonLowMastery: 'Needs mastery boost',
  srsReasonWeakSkills: 'Focus on weak skills',
  srsReasonRetention: 'Memory retention check',
  srsReasonScheduled: 'Scheduled review',
  srsEmptyTitle: 'Your review queue is clear',
  srsEmptyBody: 'Practice any textbook topic to generate your personalized spaced repetition review schedule.',
  voiceCommandsBtn: 'Voice Commands',
  voiceCommandsTitle: 'Voice Commands Guide',
  voiceCommandsSubtitle: 'Speak naturally during a live voice session or send any spoken command directly to your tutor.',
  voiceCommandsFlowTitle: 'How Live Voice Works',
  voiceCommandsStep1Title: '1. Speak naturally',
  voiceCommandsStep1Desc: 'Tap Start Voice and speak in your chosen lesson language.',
  voiceCommandsStep2Title: '2. Textbook grounding',
  voiceCommandsStep2Desc: 'Ustoz AI checks your words against the active chapter.',
  voiceCommandsStep3Title: '3. Instant response',
  voiceCommandsStep3Desc: 'Interrupt anytime to clarify, repeat, or test an answer.',
  voiceCommandsFilterAll: 'All',
  voiceCommandsCatNavigation: 'Lesson Flow',
  voiceCommandsCatStudy: 'Explanations',
  voiceCommandsCatControls: 'Voice Control',
  voiceCommandsSayLabel: 'Say',
  voiceCommandsTryBtn: 'Try now',
  voiceCommandsLiveOnlyHint: 'Voice active only',
  voiceCommandsTip: 'Tip: Exact keywords are not required — natural phrasing works too, and speaking while the tutor talks pauses audio automatically.',
  peerTitle: 'Textbook Peer Comparison',
  peerSubtitle: 'How your mastery compares against the average of other learners studying the same textbooks.',
  peerYourAvgLabel: 'Your Avg.',
  peerOthersAvgLabel: 'Peers Avg.',
  peerDifferenceLabel: 'Difference',
  peerBooksComparedLabel: 'Books Compared',
  peerStudentsUnit: 'peers',
  peerStandingAhead: 'Ahead of peers',
  peerStandingOnPar: 'On par with peers',
  peerStandingBehind: 'Below peer avg',
  peerStandingNoPeers: 'No other peers yet',
  peerYouBarLabel: 'You',
  peerOthersBarLabel: 'Other Students Avg',
  peerEmptyTitle: 'No textbook progress to compare yet',
  peerEmptyBody: 'Practice topics in any textbook to compare your mastery against other students.',
  searchMatchesCountLabel: 'books matched',
  searchMatchedTopicsLabel: 'Matched topics',
  searchClearBtn: 'Clear',
  onlineImportTabUpload: 'Upload File',
  onlineImportTabWeb: 'Download from Internet',
  onlineSearchTitle: 'Search online books or paste a direct textbook URL',
  onlineSearchPlaceholder: 'Search title or author online (e.g., Physics, Algebra, Dickens)...',
  onlineSearchBtn: 'Search Web',
  onlineSearchingBtn: 'Searching...',
  onlineUrlLabel: 'Or import directly from any public PDF / TXT URL',
  onlineUrlPlaceholder: 'https://example.com/textbook.pdf',
  onlineImportBtn: 'Import URL',
  onlineImportingBtn: 'Downloading...',
  onlineSaveToLibraryBtn: 'Import to My Books',
  onlineDownloadFileBtn: 'Download File',
  onlineNoResults: 'No downloadable online books matched your query.',
  onlineEmptyHint: 'Search Gutendex & Open Library public books or paste a direct book URL to import into your Personal library.',
  onlineImportedSuccess: 'Book downloaded from the internet and saved to Personal books.',
  flashcardsTab: 'Flashcards',
  flashcardsTitle: 'Chapter Flashcards',
  flashcardsSubtitle: 'Rapid recall deck extracted from key terms and formulas in this chapter.',
  flashcardChapterLabel: 'Chapter',
  flashcardFrontLabel: 'Term / Concept',
  flashcardBackLabel: 'Definition & Context',
  flashcardFlipBtn: 'Flip Card',
  flashcardKnownBtn: 'Got It',
  flashcardAgainBtn: 'Study Again',
  flashcardPrevBtn: 'Previous',
  flashcardNextBtn: 'Next',
  flashcardShuffleBtn: 'Shuffle',
  flashcardResetBtn: 'Restart Deck',
  flashcardAiRefreshBtn: 'Enrich with AI',
  flashcardAiRefreshingBtn: 'Extracting...',
  flashcardFilterAll: 'All Cards',
  flashcardFilterReview: 'Needs Review',
  flashcardEmpty: 'No key terms found in this chapter yet.',
  flashcardCompleteTitle: 'Chapter deck mastered!',
  flashcardCompleteBody: 'You reviewed every flashcard in this chapter cleanly.',
  flashcardKnownCountLabel: 'mastered',
  flashcardListenBtn: 'Listen',
  flashcardReturnLessonBtn: 'Back to Lesson',
  reminderTitle: 'Push Study Reminders (FCM)',
  reminderSubtitle: 'Personalized Firebase Cloud Messaging reminders synced with your daily goal and SRS review schedule.',
  reminderEnableBtn: 'Enable Push Reminders',
  reminderDisableBtn: 'Pause Reminders',
  reminderTimeLabel: 'Daily reminder time',
  reminderTestBtn: 'Send Test Reminder',
  reminderSendingBtn: 'Sending...',
  reminderPreviewLabel: 'Today’s Personalized Reminder',
  reminderStatusFcm: 'FCM Push Active',
  reminderStatusBrowser: 'Browser Push Active',
  reminderStatusBlocked: 'Browser Notifications Blocked',
  reminderStatusOff: 'Reminders Paused',
  reminderVapidHint: 'Browser push alerts are ready. Add VITE_FIREBASE_VAPID_KEY for background FCM device tokens.',
  reminderOpenTopicBtn: 'Open Suggested Topic',
  reminderToastDismiss: 'Dismiss',
  reminderSentFcmFeedback: 'Delivered via Firebase Cloud Messaging.',
  reminderSentBrowserFeedback: 'Delivered via browser push notification.',
  reminderPermissionDenied: 'Browser notification permission was denied. Allow notifications in site settings to enable alerts.',
  adminPassingScoreLabel: 'Passing Score Threshold (%)',
  adminPassingScoreHint: 'Minimum mastery percentage (50–100%) required for students to unlock the next textbook topic.',
};

const UZ_LATN: TranslationDictionary = {
  brandName: 'Ustoz AI',
  tagline: 'Sizning shaxsiy AI ustozingiz',
  navHome: 'Bosh sahifa',
  navBooks: 'Kitoblarim',
  navLessons: 'Darslar',
  navProfile: 'Profil',
  navAdmin: 'Admin',
  signInTitle: 'Ustoz AI tizimiga kirish',
  signInSubtitle: 'Yuklangan darsliklaringiz asosida bosqichma-bosqich va 95% o‘zlashtirish nazorati bilan o‘rganing.',
  signInGoogle: 'Google orqali kirish',
  signInApple: 'Apple ID orqali kirish',
  signOut: 'Chiqish',
  demoPreviewBtn: 'Oflayn namunani ko‘rish',
  demoPreviewBadge: 'Oflayn namuna rejimi (bulutga saqlanmaydi)',
  appleSetupHint: 'Apple ID orqali kirish uchun Firebase Console Authentication bo‘limida Apple provayderini yoqish kerak.',
  themeLabel: 'Mavzu',
  themeLight: 'Yorug‘',
  themeDark: 'Qorong‘i',
  themeSystem: 'Tizim',
  languageLabel: 'Til',
  heroHeading: 'O‘z darsliklaringizning har bir bobini mukammal o‘zlashtiring.',
  heroBody: 'PDF darslik yoki sahifa rasmlarini yuklang. Ustoz AI akademik darajani aniqlaydi, kitobingizdagi aniq ta’rif va formulalar asosida o‘qitadi hamda faqat 95% natija bilan keyingi mavzuni ochadi.',
  ctaUploadBook: 'Kitob yuklash',
  ctaContinueLesson: 'Darsni davom ettirish',
  ctaStartVoice: 'Ovozli ustozni boshlash',
  ctaBrowseBooks: 'Kitoblarimga o‘tish',
  promoBannerTitle: 'Birinchi 500 foydalanuvchi aksiyasi',
  promoBannerBody: 'Ilk 100 ro‘yxatdan o‘tgan o‘quvchiga 12 oy Pro bepul. Keyingi 400 nafariga 1 oy Pro bepul beriladi.',
  recentBooksTitle: 'Saqlangan darsliklaringiz',
  noBooksYet: 'Hali darslik yuklanmagan.',
  uploadFirstBook: 'Boshlash uchun birinchi PDF yoki sahifa rasmini yuklang.',
  booksTitle: 'Mening kitoblarim',
  booksSubtitle: 'Avtomatik OCR va bob-mavzu ajratishga ega shaxsiy yopiq kutubxona.',
  searchBooksPlaceholder: 'Nomi, muallifi yoki mavzusi bo‘yicha qidirish...',
  uploadDropLabel: 'PDF darslik yoki sahifa rasmini yuklang',
  uploadFormatsHint: 'PDF, PNG, JPG va WEBP (1 GB gacha). Tezkor parallel oqimli yuklash va OCR.',
  uploadingStatus: 'Shaxsiy saqlash joyiga yuklanmoqda...',
  extractingStatus: 'Matn va mavzular ajratilmoqda (OCR)...',
  readyStatus: 'Tayyor',
  errorStatus: 'Xatolik',
  levelSchool: 'Maktab',
  levelLyceum: 'Litsey',
  levelUniversity: 'Universitet',
  inferredLevelLabel: 'Aniqlangan daraja',
  topicsLabel: 'Mavzular',
  resumeLesson: 'Darsni ochish',
  replaceFile: 'Faylni almashtirish',
  deleteBook: 'O‘chirish',
  confirmDeleteBook: 'Ushbu darslik va ajratilgan ma’lumotlarni o‘chirasizmi?',
  lessonSelectBookFirst: 'Darsni boshlash uchun «Kitoblarim» bo‘limidan kitob va mavzuni tanlang.',
  lessonTitle: 'Interaktiv dars',
  masteryTitle: '95% o‘zlashtirish nazorati',
  masteryUnlockRule: 'Keyingi mavzuni ochish uchun kamida 95% natija kerak',
  masteryUnlocked: 'Ochildi (95%+ bajarildi)',
  masteryLocked: '95% dan past — yopiq',
  weakSkillsTitle: 'Kuchaytirish kerak bo‘lgan jihatlar',
  noWeakSkills: 'Hozircha zaif ko‘nikmalar aniqlanmadi.',
  pillarConcept: 'Tushuncha mohiyati',
  pillarExamples: 'Yangi misollar',
  pillarIndependent: 'Mustaqil javob',
  pillarApplication: 'Amaliy qo‘llash',
  personaPatient: 'Sabrli va qo‘llab-quvvatlovchi',
  personaDiagnostic: 'Diqqatli va tahliliy',
  personaFirm: 'Qat’iy va intizomli',
  tutorThinking: 'Darslik va javob tahlil qilinmoqda...',
  tutorListening: 'Sizni tinglayapman...',
  tutorSpeaking: 'Gapirmoqda...',
  tutorIdle: 'Javobingizni kutmoqda',
  voiceStart: 'Ovozni yoqish',
  voiceStop: 'Ovozni to‘xtatish',
  voiceMute: 'Ovozni o‘chirish',
  voiceUnmute: 'Mikrofonni yoqish',
  voiceInterrupt: 'To‘xtatish',
  voiceRepeat: 'Qayta tushuntirish',
  switchToText: 'Matn rejimi',
  micPermissionError: 'Mikrofonga ruxsat berilmadi yoki mavjud emas. Matn rejimida davom etilmoqda.',
  messagePlaceholder: 'Javobingizni yozing, boshqa misol so‘rang yoki o‘z so‘zingiz bilan tushuntiring...',
  sendBtn: 'Yuborish',
  generateNotesBtn: 'Dars konspektini saqlash',
  savedNotesTab: 'Saqlangan konspektlar',
  lessonChatTab: 'Dars suhbati',
  noteConcepts: 'Asosiy tushunchalar',
  noteDefinitions: 'Ta’riflar',
  noteFormulas: 'Formulalar',
  noteExamples: 'Misollar',
  noteMistakes: 'Ko‘p uchraydigan xatolar',
  noteRecap: 'Qisqa xulosa',
  noNotesYet: 'Bu mavzu uchun hali konspekt saqlanmagan. Mashg‘ulotdan so‘ng «Dars konspektini saqlash» tugmasini bosing.',
  profileTitle: 'Profil va obuna',
  publicIdLabel: 'Doimiy 12 xonali ommaviy ID',
  copyId: 'ID nusxalash',
  copiedId: 'Nusxalandi',
  accountInfoTitle: 'Hisob ma’lumotlari',
  currentPlanLabel: 'Joriy tarif',
  planFree: 'FREE',
  planPro: 'PRO',
  promoStatusLabel: 'Ro‘yxatdan o‘tish aksiyasi',
  promoTop100Desc: 'Ilk 100 foydalanuvchi — 12 oy Pro bepul',
  promoNext400Desc: 'Ilk 500 foydalanuvchi — 1 oy Pro bepul',
  promoStandardDesc: 'Standart ro‘yxatdan o‘tish tarifi',
  planExpiresLabel: 'Amal qilish muddati',
  plansCompareTitle: 'Tariflar',
  freePlanDesc: 'Shaxsiy kutubxona, moslashuvchan ustoz, 95% nazorat, cheklangan ovoz va konspekt.',
  proPlanDesc: 'Kengaytirilgan kutubxona, uzoq ovozli darslar, to‘liq tarix va chuqur tahlil.',
  requestProTitle: 'Pro tarifiga o‘tish',
  requestProSubtitle: '12 xonali ID raqamingiz bilan so‘rov yuboring yoki Telegram orqali adminga murojaat qiling.',
  selectBillingPeriod: 'Obuna davrini tanlang',
  monthlyLabel: 'Oylik',
  yearlyLabel: 'Yillik',
  requestNotePlaceholder: 'Administrator uchun qo‘shimcha izoh...',
  submitProRequest: 'Pro so‘rovini yuborish',
  proRequestSent: 'Pro so‘rovingiz administratorga yuborildi.',
  openTelegramBtn: 'Telegram orqali bog‘lanish',
  telegramNotConfigured: 'Telegram manzili hali Super Admin tomonidan kiritilmagan.',
  adminTitle: 'Super Admin boshqaruv paneli',
  adminSearchPlaceholder: '12 xonali ID bo‘yicha qidirish...',
  adminSearchBtn: 'Qidirish',
  adminUserNotFound: 'Bunday 12 xonali ID ga ega foydalanuvchi topilmadi.',
  adminAssignPro: 'Pro berish',
  adminAssignFree: 'Free qilish',
  adminExtendDays: 'Uzaytirish (kun)',
  adminRevoke: 'Pro ni bekor qilish',
  adminSettingsTitle: 'Tizim sozlamalari va narxlar',
  adminSaveSettings: 'Sozlamalarni saqlash',
  adminSettingsSaved: 'Tizim sozlamalari saqlandi.',
  adminRequestsTitle: 'Pro so‘rovlari',
  adminApprove: 'Tasdiqlash',
  adminReject: 'Rad etish',
  adminLogsTitle: 'Obuna o‘zgarishlari tarixi',
  adminTelegramLabel: 'Admin Telegram username (@ belgisiz)',
  streakTitle: 'Kunlik o‘zlashtirish seriyasi',
  streakDaysUnit: 'kun',
  streakBestLabel: 'Rekord',
  streakCompletedToday: 'Bugungi 95%+ maqsad bajarildi',
  streakAtRisk: 'Seriyani saqlash uchun bugun bir mavzuni 95%+ yakunlang',
  streakStartHint: 'Kunlik seriyani boshlash uchun istalgan mavzuda 95% ga yeting',
  streakLast7Days: 'So‘nggi 7 kun',
  unlimitedBooksLabel: 'Cheksiz kitoblar',
  superAdminLabel: 'Super Admin',
  schoolLibraryBadge: 'Maktab darsligi',
  allGradesLabel: 'Barcha sinflar',
  allSubjectsLabel: 'Barcha fanlar',
  gradeSuffix: '-sinf',
  progressChartsTitle: 'Taraqqiyot grafiklari',
  progressChartsSubtitle: 'O‘zlashtirish dinamikasi, dars chastotasi va mavzularning yakunlanish ko‘rsatkichi.',
  chartRange7d: '7 kun',
  chartRange14d: '14 kun',
  chartRange30d: '30 kun',
  kpiAvgMastery: 'O‘rtacha o‘zlashtirish',
  kpiActiveDays: 'Faol o‘qish kunlari',
  kpiTopicsMastered: 'Yakunlangan mavzular (95%+)',
  chartMasteryOverTimeTitle: 'Vaqt bo‘yicha o‘zlashtirish',
  chartMasteryOverTimeDesc: '95% ochilish chegarasi sari o‘zlashtirish darajasining o‘sishi',
  chartFrequencyTitle: 'Dars chastotasi',
  chartFrequencyDesc: 'Kunlik mashg‘ulotlar va savol-javoblar soni',
  chartTopicCompletionTitle: 'Mavzularni yakunlash foizi',
  chartTopicCompletionDesc: 'Faol kitoblar bo‘yicha 95%+ yakunlangan, jarayondagi va boshlanmagan mavzular',
  chartMasteryTargetLabel: '95% chegara',
  chartSessionsLabel: 'Darslar',
  chartInteractionsLabel: 'Javoblar',
  chartStatusMastered: 'Yakunlangan',
  chartStatusInProgress: 'Jarayonda',
  chartStatusNotStarted: 'Boshlanmagan',
  chartEmptyTitle: 'Hali dars faolligi qayd etilmagan',
  chartEmptyBody: 'Grafiklar paydo bo‘lishi uchun istalgan darslik mavzusida mashg‘ulot o‘tkazing.',
  listenTutorBtn: 'Eshitish',
  stopAudioBtn: 'To‘xtatish',
  autoSpeakLabel: 'Ustoz ovozini avtomatik o‘qish',
  micUnavailableNotice: 'Mikrofon topilmadi — ovozli ustoz tinglash va matn rejimida ishlamoqda.',
  practiceLevelLabel: 'Mashq darajasi',
  topicSelectorLabel: 'Mavzuni tanlash',
  skipTopicBtn: 'Mavzuni tashlab o‘tish',
  freePracticeOn: 'Erkin mavzu tanlash: YOQILGAN',
  freePracticeOff: 'Erkin mavzu tanlash: O‘CHIQ',
  voiceSettingsBtn: 'Ovoz sozlamalari',
  voiceSettingsTitle: 'Ovoz sozlamalari',
  voiceSettingsSubtitle: 'Matnni avtomatik o‘qishni yoqing yoki o‘chiring va ustoz uchun AI ovoz modelini tanlang.',
  voiceAutoPlayTitle: 'Matnni avtomatik o‘qish (TTS)',
  voiceAutoPlayDesc: 'Ustozning har bir yangi javobini kelganda avtomatik ovozda o‘qiydi.',
  voiceModelLabel: 'AI ustoz ovoz modeli',
  voiceModelHint: 'Ham matnli dars ovozi, ham jonli ovozli muloqot uchun amal qiladi.',
  voicePreviewBtn: 'Sinab ko‘rish',
  voicePreviewingBtn: 'Ijro etilmoqda',
  voiceSelectedLabel: 'Tanlangan',
  voiceDoneBtn: 'Tayyor',
  bookSelectorLabel: 'Kitobni tanlash',
  exportPdfBtn: 'PDF yuklab olish',
  exportingPdfBtn: 'Tayyorlanmoqda...',
  pdfTopicSummaryTitle: 'Mavzu xulosasi',
  pdfKeyTermsTitle: 'Asosiy atamalar',
  pdfSavedNotesTitle: 'Saqlangan dars konspektlari',
  pdfDiscussionTitle: 'Dars suhbati',
  pdfStudentLabel: 'O‘quvchi',
  pdfTutorLabel: 'Ustoz AI',
  pdfExportedAtLabel: 'Oflayn o‘qish uchun saqlangan',
  pdfPageLabel: 'Sahifa',
  dailyGoalTitle: 'Kunlik o‘qish maqsadi',
  dailyGoalSubtitle: 'Kunlik o‘qish me’yorini belgilang va so‘nggi 14 kundagi natijangizni kuzating.',
  dailyGoalTypeLabel: 'Maqsad turi',
  dailyGoalTypeMinutes: 'Daqiqa / kun',
  dailyGoalTypeTopics: 'Mavzu / kun',
  dailyGoalTargetLabel: 'Kunlik me’yor',
  dailyGoalMinutesUnit: 'daq',
  dailyGoalTopicsUnit: 'mavzu',
  dailyGoalSaveBtn: 'Maqsadni saqlash',
  dailyGoalSavedBadge: 'Saqlandi',
  dailyGoalTodayProgress: 'Bugungi natija',
  dailyGoalCompletedLabel: 'Bugungi maqsad bajarildi!',
  dailyGoalRemainingLabel: 'bugun qoldi',
  dailyGoalChartTitle: 'Kunlik maqsad bajarilishi (14 kun)',
  dailyGoalChartDesc: 'Kunlik o‘qish natijalarining belgilangan maqsadga nisbati',
  dailyGoalTargetLineLabel: 'Kunlik maqsad',
  dailyGoalHitDaysLabel: 'Bajarilgan kunlar',
  personalBooksLabel: 'Shaxsiy',
  personalBooksBadge: 'Shaxsiy kitob',
  personalBooksEmpty: 'Shaxsiy bo‘limda hali yuklangan kitob yo‘q.',
  srsTitle: 'Kunlik takrorlash rejasi (SRS)',
  srsSubtitle: 'O‘zlashtirish tarixi va eslab qolish egri chizig‘iga ko‘ra bugun takrorlash tavsiya etilgan mavzular.',
  srsDueTodayLabel: 'Bugun takrorlash',
  srsOverdueLabel: 'Muddati o‘tgan',
  srsUpcomingLabel: 'Rejadagi',
  srsAvgRetentionLabel: 'O‘rtacha xotira',
  srsIntervalLabel: 'Interval',
  srsRetentionLabel: 'Eslab qolish',
  srsReviewNowBtn: 'Takrorlash',
  srsActiveTopicBadge: 'Joriy mavzu',
  srsSnoozeBtn: 'Takrorladim',
  srsStatusDueToday: 'Bugun kerak',
  srsDaysSuffix: 'kun',
  srsUpcomingBadge: 'Keyingi',
  srsReasonLowMastery: 'O‘zlashtirishni mustahkamlash',
  srsReasonWeakSkills: 'Zaif jihatlarni takrorlash',
  srsReasonRetention: 'Xotirada yangilash',
  srsReasonScheduled: 'Rejali takrorlash',
  srsEmptyTitle: 'Bugungi takrorlashlar navbati bo‘sh',
  srsEmptyBody: 'Shaxsiy takrorlash jadvali shakllanishi uchun istalgan darslik mavzusida mashg‘ulot o‘tkazing.',
  voiceCommandsBtn: 'Ovozli buyruqlar',
  voiceCommandsTitle: 'Ovozli buyruqlar qo‘llanmasi',
  voiceCommandsSubtitle: 'Jonli ovozli dars paytida tabiiy gapiring yoki istalgan buyruqni ustozga sinov tariqasida yuboring.',
  voiceCommandsFlowTitle: 'Jonli ovozli dars qanday ishlaydi',
  voiceCommandsStep1Title: '1. Tabiiy gapiring',
  voiceCommandsStep1Desc: '«Ovozni yoqish»ni bosing va tanlangan tilda gapiring.',
  voiceCommandsStep2Title: '2. Darslik tekshiruvi',
  voiceCommandsStep2Desc: 'Ustoz AI nutqingizni joriy bob va formulalar bilan solishtiradi.',
  voiceCommandsStep3Title: '3. Tezkor javob',
  voiceCommandsStep3Desc: 'Istalgan payt to‘xtating, qayta so‘rang yoki javob bering.',
  voiceCommandsFilterAll: 'Barchasi',
  voiceCommandsCatNavigation: 'Dars jarayoni',
  voiceCommandsCatStudy: 'Tushuntirishlar',
  voiceCommandsCatControls: 'Ovoz boshqaruvi',
  voiceCommandsSayLabel: 'Ayting',
  voiceCommandsTryBtn: 'Sinab ko‘rish',
  voiceCommandsLiveOnlyHint: 'Faqat jonli ovozda',
  voiceCommandsTip: 'Maslahat: Aniq qolip shart emas — oddiy gap ham tushuniladi, ustoz gapirayotganda so‘z boshlasangiz ovoz avtomatik to‘xtaydi.',
  peerTitle: 'Boshqa o‘quvchilar bilan taqqoslash',
  peerSubtitle: 'Sizning o‘zlashtirishingiz xuddi shu darsliklardan foydalanayotgan boshqa o‘quvchilarning o‘rtacha natijasi bilan qanday solishtirilishi.',
  peerYourAvgLabel: 'Sizning o‘rtacha',
  peerOthersAvgLabel: 'Boshqalar o‘rtachasi',
  peerDifferenceLabel: 'Farq',
  peerBooksComparedLabel: 'Taqqoslangan kitoblar',
  peerStudentsUnit: 'o‘quvchi',
  peerStandingAhead: 'O‘rtachadan yuqori',
  peerStandingOnPar: 'O‘rtacha bilan teng',
  peerStandingBehind: 'Ko‘proq mashq kerak',
  peerStandingNoPeers: 'Hali boshqa o‘quvchilar yo‘q',
  peerYouBarLabel: 'Siz',
  peerOthersBarLabel: 'Boshqa o‘quvchilar o‘rtachasi',
  peerEmptyTitle: 'Taqqoslash uchun hali darslik natijalari yo‘q',
  peerEmptyBody: 'Natijangizni boshqa o‘quvchilar bilan solishtirish uchun istalgan darslik mavzusini o‘rganing.',
  searchMatchesCountLabel: 'ta kitob topildi',
  searchMatchedTopicsLabel: 'Mos mavzular',
  searchClearBtn: 'Tozalash',
  onlineImportTabUpload: 'Fayl yuklash',
  onlineImportTabWeb: 'Internetdan yuklab olish',
  onlineSearchTitle: 'Internet kutubxonalardan kitob qidiring yoki to‘g‘ridan-to‘g‘ri havola kiriting',
  onlineSearchPlaceholder: 'Kitob nomi yoki muallifni qidiring (masalan: Physics, Algebra, Jules Verne)...',
  onlineSearchBtn: 'Internetdan qidirish',
  onlineSearchingBtn: 'Qidirilmoqda...',
  onlineUrlLabel: 'Yoki ochiq PDF / TXT kitob havolasini (URL) kiriting',
  onlineUrlPlaceholder: 'https://example.com/darslik.pdf',
  onlineImportBtn: 'URL orqali yuklash',
  onlineImportingBtn: 'Yuklanmoqda...',
  onlineSaveToLibraryBtn: 'Kutubxonaga saqlash',
  onlineDownloadFileBtn: 'Faylni yuklab olish',
  onlineNoResults: 'So‘rovingiz bo‘yicha yuklab olinadigan kitob topilmadi.',
  onlineEmptyHint: 'Internetdan kitob qidiring yoki PDF/TXT havolasini joylab Shaxsiy bo‘limingizga saqlang yoxud qurilmangizga yuklab oling.',
  onlineImportedSuccess: 'Kitob internetdan yuklab olindi va «Shaxsiy» bo‘limiga saqlandi.',
  flashcardsTab: 'Fleshkartalar',
  flashcardsTitle: 'Bob bo‘yicha fleshkartalar',
  flashcardsSubtitle: 'Ushbu bobdagi asosiy atamalar va formulalarni tezkor takrorlash to‘plami.',
  flashcardChapterLabel: 'Bob',
  flashcardFrontLabel: 'Atama / Tushuncha',
  flashcardBackLabel: 'Ta’rif va izoh',
  flashcardFlipBtn: 'Kartani aylantirish',
  flashcardKnownBtn: 'Bildim',
  flashcardAgainBtn: 'Qayta ko‘rish',
  flashcardPrevBtn: 'Oldingi',
  flashcardNextBtn: 'Keyingi',
  flashcardShuffleBtn: 'Aralashtirish',
  flashcardResetBtn: 'Qaytadan boshlash',
  flashcardAiRefreshBtn: 'AI bilan boyitish',
  flashcardAiRefreshingBtn: 'Ajratilmoqda...',
  flashcardFilterAll: 'Barcha kartalar',
  flashcardFilterReview: 'Takrorlash kerak',
  flashcardEmpty: 'Bu bobda hali asosiy atamalar topilmadi.',
  flashcardCompleteTitle: 'Bob kartalari o‘zlashtirildi!',
  flashcardCompleteBody: 'Ushbu bobdagi barcha atamalarni muvaffaqiyatli takrorladingiz.',
  flashcardKnownCountLabel: 'o‘zlashtirildi',
  flashcardListenBtn: 'Tinglash',
  flashcardReturnLessonBtn: 'Darsga qaytish',
  reminderTitle: 'Kunlik eslatmalar (FCM Push)',
  reminderSubtitle: 'Kunlik o‘qish maqsadingiz va SRS takrorlash jadvalingiz asosidagi shaxsiy push-xabarnomalar.',
  reminderEnableBtn: 'Push-eslatmalarni yoqish',
  reminderDisableBtn: 'Eslatmalarni to‘xtatish',
  reminderTimeLabel: 'Kunlik eslatma vaqti',
  reminderTestBtn: 'Sinov xabarnomasini yuborish',
  reminderSendingBtn: 'Yuborilmoqda...',
  reminderPreviewLabel: 'Bugungi shaxsiy eslatma matni',
  reminderStatusFcm: 'FCM Push faol',
  reminderStatusBrowser: 'Brauzer push faol',
  reminderStatusBlocked: 'Brauzer bildirishnomalari bloklangan',
  reminderStatusOff: 'Eslatmalar o‘chirilgan',
  reminderVapidHint: 'Brauzer push bildirishnomalari tayyor. Fon rejimidagi FCM tokenlar uchun VITE_FIREBASE_VAPID_KEY kiriting.',
  reminderOpenTopicBtn: 'Tavsiya etilgan mavzuga o‘tish',
  reminderToastDismiss: 'Yopish',
  reminderSentFcmFeedback: 'Firebase Cloud Messaging orqali yuborildi.',
  reminderSentBrowserFeedback: 'Brauzer push bildirishnomasi orqali yuborildi.',
  reminderPermissionDenied: 'Brauzerda bildirishnoma ruxsati rad etilgan. Sayt sozlamalaridan ruxsat bering.',
  adminPassingScoreLabel: 'O‘tish foizi chegarasi (%)',
  adminPassingScoreHint: 'Talabalar keyingi mavzuni ochishi uchun zarur bo‘lgan minimal o‘zlashtirish foizi (50–100%).',
};

const UZ_CYRL: TranslationDictionary = {
  brandName: 'Ustoz AI',
  tagline: 'Сизнинг шахсий AI устозингиз',
  navHome: 'Бош саҳифа',
  navBooks: 'Китобларим',
  navLessons: 'Дарслар',
  navProfile: 'Профил',
  navAdmin: 'Админ',
  signInTitle: 'Ustoz AI тизимига кириш',
  signInSubtitle: 'Юкланган дарсликларингиз асосида босқичма-босқич ва 95% ўзлаштириш назорати билан ўрганинг.',
  signInGoogle: 'Google орқали кириш',
  signInApple: 'Apple ID орқали кириш',
  signOut: 'Чиқиш',
  demoPreviewBtn: 'Офлайн намунани кўриш',
  demoPreviewBadge: 'Офлайн намуна режими (булутга сақланмайди)',
  appleSetupHint: 'Apple ID орқали кириш учун Firebase Console Authentication бўлимида Apple провайдерини ёқиш керак.',
  themeLabel: 'Мавзу',
  themeLight: 'Ёруғ',
  themeDark: 'Қоронғи',
  themeSystem: 'Тизим',
  languageLabel: 'Тил',
  heroHeading: 'Ўз дарсликларингизнинг ҳар бир бобини мукаммал ўзлаштиринг.',
  heroBody: 'PDF дарслик ёки саҳифа расмларини юкланг. Ustoz AI академик даражани аниқлайди, китобингиздаги аниқ таъриф ва формулалар асосида ўқитади ҳамда фақат 95% натижа билан кейинги мавзуни очади.',
  ctaUploadBook: 'Китоб юклаш',
  ctaContinueLesson: 'Дарсни давом эттириш',
  ctaStartVoice: 'Овозли устозни бошлаш',
  ctaBrowseBooks: 'Китобларимга ўтиш',
  promoBannerTitle: 'Биринчи 500 фойдаланувчи акцияси',
  promoBannerBody: 'Илк 100 рўйхатдан ўтган ўқувчига 12 ой Pro бепул. Кейинги 400 нафарига 1 ой Pro бепул берилади.',
  recentBooksTitle: 'Сақланган дарсликларингиз',
  noBooksYet: 'Ҳали дарслик юкланмаган.',
  uploadFirstBook: 'Бошлаш учун биринчи PDF ёки саҳифа расмини юкланг.',
  booksTitle: 'Менинг китобларим',
  booksSubtitle: 'Автоматик OCR ва боб-мавзу ажратишга эга шахсий ёпиқ кутубхона.',
  searchBooksPlaceholder: 'Номи, муаллифи ёки мавзуси бўйича қидириш...',
  uploadDropLabel: 'PDF дарслик ёки саҳифа расмини юкланг',
  uploadFormatsHint: 'PDF, PNG, JPG ва WEBP (1 GB гача). Тезкор параллел оқимли юклаш ва OCR.',
  uploadingStatus: 'Шахсий сақлаш жойига юкланмоқда...',
  extractingStatus: 'Матн ва мавзулар ажратилмоқда (OCR)...',
  readyStatus: 'Тайёр',
  errorStatus: 'Хатолик',
  levelSchool: 'Мактаб',
  levelLyceum: 'Лицей',
  levelUniversity: 'Университет',
  inferredLevelLabel: 'Аниқланган даража',
  topicsLabel: 'Мавзулар',
  resumeLesson: 'Дарсни очиш',
  replaceFile: 'Файлни алмаштириш',
  deleteBook: 'Ўчириш',
  confirmDeleteBook: 'Ушбу дарслик ва ажратилган маълумотларни ўчирасизми?',
  lessonSelectBookFirst: 'Дарсни бошлаш учун «Китобларим» бўлимидан китоб ва мавзуни танланг.',
  lessonTitle: 'Интерактив дарс',
  masteryTitle: '95% ўзлаштириш назорати',
  masteryUnlockRule: 'Кейинги мавзуни очиш учун камида 95% натижа керак',
  masteryUnlocked: 'Очилди (95%+ бажарилди)',
  masteryLocked: '95% дан паст — ёпиқ',
  weakSkillsTitle: 'Кучайтириш керак бўлган жиҳатлар',
  noWeakSkills: 'Ҳозирча заиф кўникмалар аниқланмади.',
  pillarConcept: 'Тушунча моҳияти',
  pillarExamples: 'Янги мисоллар',
  pillarIndependent: 'Мустақил жавоб',
  pillarApplication: 'Амалий қўллаш',
  personaPatient: 'Сабрли ва қўллаб-қувватловчи',
  personaDiagnostic: 'Диққатли ва таҳлилий',
  personaFirm: 'Қатъий ва интизомли',
  tutorThinking: 'Дарслик ва жавоб таҳлил қилинмоқда...',
  tutorListening: 'Сизни тинглаяпман...',
  tutorSpeaking: 'Гапирмоқда...',
  tutorIdle: 'Жавобингизни кутмоқда',
  voiceStart: 'Овозни ёқиш',
  voiceStop: 'Овозни тўхтатиш',
  voiceMute: 'Овозни ўчириш',
  voiceUnmute: 'Микрофонни ёқиш',
  voiceInterrupt: 'Тўхтатиш',
  voiceRepeat: 'Қайта тушунтириш',
  switchToText: 'Матн режими',
  micPermissionError: 'Микрофонга рухсат берилмади ёки мавжуд эмас. Матн режимида давом этилмоқда.',
  messagePlaceholder: 'Жавобингизни ёзинг, бошқа мисол сўранг ёки ўз сўзингиз билан тушунтиринг...',
  sendBtn: 'Юбориш',
  generateNotesBtn: 'Дарс конспектини сақлаш',
  savedNotesTab: 'Сақланган конспектлар',
  lessonChatTab: 'Дарс суҳбати',
  noteConcepts: 'Асосий тушунчалар',
  noteDefinitions: 'Таърифлар',
  noteFormulas: 'Формулалар',
  noteExamples: 'Мисоллар',
  noteMistakes: 'Кўп учрайдиган хатолар',
  noteRecap: 'Қисқа хулоса',
  noNotesYet: 'Бу мавзу учун ҳали конспект сақланмаган. Машғулотдан сўнг «Дарс конспектини сақлаш» тугмасини босинг.',
  profileTitle: 'Профил ва обуна',
  publicIdLabel: 'Доимий 12 хонали оммавий ID',
  copyId: 'ID нусхалаш',
  copiedId: 'Нусхаланди',
  accountInfoTitle: 'Ҳисоб маълумотлари',
  currentPlanLabel: 'Жорий тариф',
  planFree: 'FREE',
  planPro: 'PRO',
  promoStatusLabel: 'Рўйхатдан ўтиш акцияси',
  promoTop100Desc: 'Илк 100 фойдаланувчи — 12 ой Pro бепул',
  promoNext400Desc: 'Илк 500 фойдаланувчи — 1 ой Pro бепул',
  promoStandardDesc: 'Стандарт рўйхатдан ўтиш тарифи',
  planExpiresLabel: 'Амал қилиш муддати',
  plansCompareTitle: 'Тарифлар',
  freePlanDesc: 'Шахсий кутубхона, мослашувчан устоз, 95% назорат, чекланган овоз ва конспект.',
  proPlanDesc: 'Кенгайтирилган кутубхона, узоқ овозли дарслар, тўлиқ тарих ва чуқур таҳлил.',
  requestProTitle: 'Pro тарифига ўтиш',
  requestProSubtitle: '12 хонали ID рақамингиз билан сўров юборинг ёки Telegram орқали админга мурожаат қилинг.',
  selectBillingPeriod: 'Обуна даврини танланг',
  monthlyLabel: 'Ойлик',
  yearlyLabel: 'Йиллик',
  requestNotePlaceholder: 'Администратор учун қўшимча изоҳ...',
  submitProRequest: 'Pro сўровини юбориш',
  proRequestSent: 'Pro сўровингиз администраторга юборилди.',
  openTelegramBtn: 'Telegram орқали боғланиш',
  telegramNotConfigured: 'Telegram манзили ҳали Super Admin томонидан киритилмаган.',
  adminTitle: 'Super Admin бошқарув панели',
  adminSearchPlaceholder: '12 хонали ID бўйича қидириш...',
  adminSearchBtn: 'Қидириш',
  adminUserNotFound: 'Бундай 12 хонали ID га эга фойдаланувчи топилмади.',
  adminAssignPro: 'Pro бериш',
  adminAssignFree: 'Free қилиш',
  adminExtendDays: 'Узайтириш (кун)',
  adminRevoke: 'Pro ни бекор қилиш',
  adminSettingsTitle: 'Тизим созламалари ва нархлар',
  adminSaveSettings: 'Созламаларни сақлаш',
  adminSettingsSaved: 'Тизим созламалари сақланди.',
  adminRequestsTitle: 'Pro сўровлари',
  adminApprove: 'Тасдиқлаш',
  adminReject: 'Рад этиш',
  adminLogsTitle: 'Обуна ўзгаришлари тарихи',
  adminTelegramLabel: 'Admin Telegram username (@ белгисиз)',
  streakTitle: 'Кунлик ўзлаштириш серияси',
  streakDaysUnit: 'кун',
  streakBestLabel: 'Рекорд',
  streakCompletedToday: 'Бугунги 95%+ мақсад бажарилди',
  streakAtRisk: 'Серияни сақлаш учун бугун бир мавзуни 95%+ якунланг',
  streakStartHint: 'Кунлик серияни бошлаш учун исталган мавзуда 95% га етинг',
  streakLast7Days: 'Сўнгги 7 кун',
  unlimitedBooksLabel: 'Чексиз китоблар',
  superAdminLabel: 'Супер Админ',
  schoolLibraryBadge: 'Мактаб дарслиги',
  allGradesLabel: 'Барча синфлар',
  allSubjectsLabel: 'Барча фанлар',
  gradeSuffix: '-синф',
  progressChartsTitle: 'Тараққиёт графиклари',
  progressChartsSubtitle: 'Ўзлаштириш динамикаси, дарс частотаси ва мавзуларнинг якунланиш кўрсаткичи.',
  chartRange7d: '7 кун',
  chartRange14d: '14 кун',
  chartRange30d: '30 кун',
  kpiAvgMastery: 'Ўртача ўзлаштириш',
  kpiActiveDays: 'Фаол ўқиш кунлари',
  kpiTopicsMastered: 'Якунланган мавзулар (95%+)',
  chartMasteryOverTimeTitle: 'Вақт бўйича ўзлаштириш',
  chartMasteryOverTimeDesc: '95% очилиш чегараси сари ўзлаштириш даражасининг ўсиши',
  chartFrequencyTitle: 'Дарс частотаси',
  chartFrequencyDesc: 'Кунлик машғулотлар ва савол-жавоблар сони',
  chartTopicCompletionTitle: 'Мавзуларни якунлаш фоизи',
  chartTopicCompletionDesc: 'Фаол китоблар бўйича 95%+ якунланган, жараёндаги ва бошланмаган мавзулар',
  chartMasteryTargetLabel: '95% чегара',
  chartSessionsLabel: 'Дарслар',
  chartInteractionsLabel: 'Жавоблар',
  chartStatusMastered: 'Якунланган',
  chartStatusInProgress: 'Жараёнда',
  chartStatusNotStarted: 'Бошланмаган',
  chartEmptyTitle: 'Ҳали дарс фаоллиги қайд этилмаган',
  chartEmptyBody: 'Графиклар пайдо бўлиши учун исталган дарслик мавзусида машғулот ўтказинг.',
  listenTutorBtn: 'Эшитиш',
  stopAudioBtn: 'Тўхтатиш',
  autoSpeakLabel: 'Устоз овозини автоматик ўқиш',
  micUnavailableNotice: 'Микрофон топилмади — овозли устоз тинглаш ва матн режимида ишламоқда.',
  practiceLevelLabel: 'Машқ даражаси',
  topicSelectorLabel: 'Мавзуни танлаш',
  skipTopicBtn: 'Мавзуни ташлаб ўтиш',
  freePracticeOn: 'Эркин мавзу танлаш: ЁҚИЛГАН',
  freePracticeOff: 'Эркин мавзу танлаш: ЎЧИҚ',
  voiceSettingsBtn: 'Овоз созламалари',
  voiceSettingsTitle: 'Овоз созламалари',
  voiceSettingsSubtitle: 'Матнни автоматик ўқишни бошқаринг ва устоз учун AI овоз моделини танланг.',
  voiceAutoPlayTitle: 'Матнни автоматик ўқиш (TTS)',
  voiceAutoPlayDesc: 'Устознинг ҳар бир янги жавобини келганда автоматик овоз билан ўқийди.',
  voiceModelLabel: 'AI устоз овоз модели',
  voiceModelHint: 'Ҳам матнли дарс овози, ҳам жонли овозли мулоқот учун амал қилади.',
  voicePreviewBtn: 'Синаб кўриш',
  voicePreviewingBtn: 'Ижро этилмоқда',
  voiceSelectedLabel: 'Танланган',
  voiceDoneBtn: 'Тайёр',
  bookSelectorLabel: 'Китобни танлаш',
  exportPdfBtn: 'PDF юклаб олиш',
  exportingPdfBtn: 'Тайёрланмоқда...',
  pdfTopicSummaryTitle: 'Мавзу хулосаси',
  pdfKeyTermsTitle: 'Асосий атамалар',
  pdfSavedNotesTitle: 'Сақланган дарс конспектлари',
  pdfDiscussionTitle: 'Дарс суҳбати',
  pdfStudentLabel: 'Ўқувчи',
  pdfTutorLabel: 'Ustoz AI',
  pdfExportedAtLabel: 'Офлайн ўқиш учун сақланган',
  pdfPageLabel: 'Саҳифа',
  dailyGoalTitle: 'Кунлик ўқиш мақсади',
  dailyGoalSubtitle: 'Кунлик ўқиш меъёрини белгиланг ва сўнгги 14 кундаги натижангизни кузатинг.',
  dailyGoalTypeLabel: 'Мақсад тури',
  dailyGoalTypeMinutes: 'Дақиқа / кун',
  dailyGoalTypeTopics: 'Мавзу / кун',
  dailyGoalTargetLabel: 'Кунлик меъёр',
  dailyGoalMinutesUnit: 'дақ',
  dailyGoalTopicsUnit: 'мавзу',
  dailyGoalSaveBtn: 'Мақсадни сақлаш',
  dailyGoalSavedBadge: 'Сақланди',
  dailyGoalTodayProgress: 'Бугунги натижа',
  dailyGoalCompletedLabel: 'Бугунги мақсад бажарилди!',
  dailyGoalRemainingLabel: 'бугун қолди',
  dailyGoalChartTitle: 'Кунлик мақсад бажарилиши (14 кун)',
  dailyGoalChartDesc: 'Кунлик ўқиш натижаларининг белгиланган мақсадга нисбати',
  dailyGoalTargetLineLabel: 'Кунлик мақсад',
  dailyGoalHitDaysLabel: 'Бажарилган кунлар',
  personalBooksLabel: 'Шахсий',
  personalBooksBadge: 'Шахсий китоб',
  personalBooksEmpty: 'Шахсий бўлимда ҳали юкланган китоб йўқ.',
  srsTitle: 'Кунлик такрорлаш режаси (SRS)',
  srsSubtitle: 'Ўзлаштириш тарихи ва эслаб қолиш эгри чизиғига кўра бугун такрорлаш тавсия этилган мавзулар.',
  srsDueTodayLabel: 'Бугун такрорлаш',
  srsOverdueLabel: 'Муддати ўтган',
  srsUpcomingLabel: 'Режадаги',
  srsAvgRetentionLabel: 'Ўртача хотира',
  srsIntervalLabel: 'Интервал',
  srsRetentionLabel: 'Эслаб қолиш',
  srsReviewNowBtn: 'Такрорлаш',
  srsActiveTopicBadge: 'Жорий мавзу',
  srsSnoozeBtn: 'Такрорладим',
  srsStatusDueToday: 'Бугун керак',
  srsDaysSuffix: 'кун',
  srsUpcomingBadge: 'Кейинги',
  srsReasonLowMastery: 'Ўзлаштиришни мустаҳкамлаш',
  srsReasonWeakSkills: 'Заиф жиҳатларни такрорлаш',
  srsReasonRetention: 'Хотирада янгилаш',
  srsReasonScheduled: 'Режали такрорлаш',
  srsEmptyTitle: 'Бугунги такрорлашлар навбати бўш',
  srsEmptyBody: 'Шахсий такрорлаш жадвали шаклланиши учун исталган дарслик мавзусида машғулот ўтказинг.',
  voiceCommandsBtn: 'Овозли буйруқлар',
  voiceCommandsTitle: 'Овозли буйруқлар қўлланмаси',
  voiceCommandsSubtitle: 'Жонли овозли дарс пайтида табиий гапиринг ёки исталган буйруқни устозга синов тариқасида юборинг.',
  voiceCommandsFlowTitle: 'Жонли овозли дарс қандай ишлайди',
  voiceCommandsStep1Title: '1. Табиий гапиринг',
  voiceCommandsStep1Desc: '«Овозни ёқиш»ни босинг ва танланган тилда гапиринг.',
  voiceCommandsStep2Title: '2. Дарслик текшируви',
  voiceCommandsStep2Desc: 'Ustoz AI нутқингизни жорий боб ва формулалар билан солиштиради.',
  voiceCommandsStep3Title: '3. Тезкор жавоб',
  voiceCommandsStep3Desc: 'Исталган пайт тўхтатинг, қайта сўранг ёки жавоб беринг.',
  voiceCommandsFilterAll: 'Барчаси',
  voiceCommandsCatNavigation: 'Дарс жараёни',
  voiceCommandsCatStudy: 'Тушунтиришлар',
  voiceCommandsCatControls: 'Овоз бошқаруви',
  voiceCommandsSayLabel: 'Айтинг',
  voiceCommandsTryBtn: 'Синаб кўриш',
  voiceCommandsLiveOnlyHint: 'Фақат жонли овозли дарсда',
  voiceCommandsTip: 'Маслаҳат: Аниқ қолип шарт эмас — оддий гап ҳам тушунилади, устоз гапираётганда сўз бошласангиз овоз автоматик тўхтайди.',
  peerTitle: 'Бошқа ўқувчилар билан таққослаш',
  peerSubtitle: 'Сизнинг ўзлаштиришингиз худди шу дарсликлардан фойдаланаётган бошқа ўқувчиларнинг ўртача натижаси билан қандай солиштирилиши.',
  peerYourAvgLabel: 'Сизнинг ўртача',
  peerOthersAvgLabel: 'Бошқалар ўртачаси',
  peerDifferenceLabel: 'Фарқ',
  peerBooksComparedLabel: 'Таққосланган китоблар',
  peerStudentsUnit: 'ўқувчи',
  peerStandingAhead: 'Ўртачадан юқори',
  peerStandingOnPar: 'Ўртача билан тенг',
  peerStandingBehind: 'Кўпроқ машқ керак',
  peerStandingNoPeers: 'Ҳали бошқа ўқувчилар йўқ',
  peerYouBarLabel: 'Сиз',
  peerOthersBarLabel: 'Бошқа ўқувчилар ўртачаси',
  peerEmptyTitle: 'Таққослаш учун ҳали дарслик натижалари йўқ',
  peerEmptyBody: 'Натижангизни бошқа ўқувчилар билан солиштириш учун исталган дарслик мавзусини ўрганинг.',
  searchMatchesCountLabel: 'та китоб топилди',
  searchMatchedTopicsLabel: 'Мос мавзулар',
  searchClearBtn: 'Тозалаш',
  onlineImportTabUpload: 'Файл юклаш',
  onlineImportTabWeb: 'Интернетдан юклаб олиш',
  onlineSearchTitle: 'Интернет кутубхоналардан китоб қидиринг ёки тўғридан-тўғри ҳавола киритинг',
  onlineSearchPlaceholder: 'Китоб номи ёки муаллифни қидиринг (масалан: Physics, Algebra)...',
  onlineSearchBtn: 'Интернетдан қидириш',
  onlineSearchingBtn: 'Қидирилмоқда...',
  onlineUrlLabel: 'Ёки очиқ PDF / TXT китоб ҳаволасини (URL) киритинг',
  onlineUrlPlaceholder: 'https://example.com/darslik.pdf',
  onlineImportBtn: 'URL орқали юклаш',
  onlineImportingBtn: 'Юкланмоқда...',
  onlineSaveToLibraryBtn: 'Кутубхонага сақлаш',
  onlineDownloadFileBtn: 'Файлни юклаб олиш',
  onlineNoResults: 'Сўровингиз бўйича юклаб олинадиган китоб топилмади.',
  onlineEmptyHint: 'Интернетдан китоб қидиринг ёки PDF/TXT ҳаволасини жойлаб Шахсий бўлимингизга сақланг ёхуд қурилмангизга юклаб олинг.',
  onlineImportedSuccess: 'Китоб интернетдан юклаб олинди ва «Шахсий» бўлимига сақланди.',
  flashcardsTab: 'Флешкарталар',
  flashcardsTitle: 'Боб бўйича флешкарталар',
  flashcardsSubtitle: 'Ушбу бобдаги асосий атамалар ва формулаларни тезкор такрорлаш тўплами.',
  flashcardChapterLabel: 'Боб',
  flashcardFrontLabel: 'Атама / Тушунча',
  flashcardBackLabel: 'Таъриф ва изоҳ',
  flashcardFlipBtn: 'Картани айлантириш',
  flashcardKnownBtn: 'Билдим',
  flashcardAgainBtn: 'Қайта кўриш',
  flashcardPrevBtn: 'Олдинги',
  flashcardNextBtn: 'Кейинги',
  flashcardShuffleBtn: 'Аралаштириш',
  flashcardResetBtn: 'Қайтадан бошлаш',
  flashcardAiRefreshBtn: 'AI билан бойитиш',
  flashcardAiRefreshingBtn: 'Ажратилмоқда...',
  flashcardFilterAll: 'Барча карталар',
  flashcardFilterReview: 'Такрорлаш керак',
  flashcardEmpty: 'Бу бобда ҳали асосий атамалар топилмади.',
  flashcardCompleteTitle: 'Боб карталари ўзлаштирилди!',
  flashcardCompleteBody: 'Ушбу бобдаги барча атамаларни муваффақиятли такрорладингиз.',
  flashcardKnownCountLabel: 'ўзлаштирилди',
  flashcardListenBtn: 'Тинглаш',
  flashcardReturnLessonBtn: 'Дарсга қайтиш',
  reminderTitle: 'Кунлик эслатмалар (FCM Push)',
  reminderSubtitle: 'Кунлик ўқиш мақсадингиз ва SRS такрорлаш жадвалингиз асосидаги шахсий push-хабарномалар.',
  reminderEnableBtn: 'Push-эслатмаларни ёқиш',
  reminderDisableBtn: 'Эслатмаларни тўхтатиш',
  reminderTimeLabel: 'Кунлик эслатма вақти',
  reminderTestBtn: 'Синов хабарномасини юбориш',
  reminderSendingBtn: 'Юборилмоқда...',
  reminderPreviewLabel: 'Бугунги шахсий эслатма матни',
  reminderStatusFcm: 'FCM Push фаол',
  reminderStatusBrowser: 'Браузер push фаол',
  reminderStatusBlocked: 'Браузер билдиришномалари блокланган',
  reminderStatusOff: 'Эслатмалар ўчирилган',
  reminderVapidHint: 'Браузер push билдиришномалари тайёр. Фон режимидаги FCM токенлар учун VITE_FIREBASE_VAPID_KEY киритинг.',
  reminderOpenTopicBtn: 'Тавсия этилган мавзуга ўтиш',
  reminderToastDismiss: 'Ёпиш',
  reminderSentFcmFeedback: 'Firebase Cloud Messaging орқали юборилди.',
  reminderSentBrowserFeedback: 'Браузер push билдиришномаси орқали юборилди.',
  reminderPermissionDenied: 'Браузерда билдиришнома рухсати рад этилган. Сайт созламаларидан рухсат беринг.',
  adminPassingScoreLabel: 'Ўтиш фоизи чегараси (%)',
  adminPassingScoreHint: 'Талабалар кейинги мавзуни очиши учун зарур бўлган минимал ўзлаштириш фоизи (50–100%).',
};

const RU: TranslationDictionary = {
  brandName: 'Ustoz AI',
  tagline: 'Sizning shaxsiy AI ustozingiz',
  navHome: 'Главная',
  navBooks: 'Мои книги',
  navLessons: 'Уроки',
  navProfile: 'Профиль',
  navAdmin: 'Админ',
  signInTitle: 'Вход в Ustoz AI',
  signInSubtitle: 'Изучайте собственные учебники пошагово с контролем освоения 95%.',
  signInGoogle: 'Войти через Google',
  signInApple: 'Войти через Apple ID',
  signOut: 'Выйти',
  demoPreviewBtn: 'Открыть офлайн-пример',
  demoPreviewBadge: 'Офлайн-просмотр (без сохранения в облаке)',
  appleSetupHint: 'Для входа через Apple ID необходимо включить провайдер Apple в Firebase Console Authentication.',
  themeLabel: 'Тема',
  themeLight: 'Светлая',
  themeDark: 'Тёмная',
  themeSystem: 'Система',
  languageLabel: 'Язык',
  heroHeading: 'Освойте каждую главу ваших учебников.',
  heroBody: 'Загружайте PDF или фото страниц. Ustoz AI определит академический уровень, объяснит материал по терминам и формулам вашей книги и откроет следующую тему только при 95% усвоения.',
  ctaUploadBook: 'Загрузить книгу',
  ctaContinueLesson: 'Продолжить урок',
  ctaStartVoice: 'Голосовой репетитор',
  ctaBrowseBooks: 'Мои книги',
  promoBannerTitle: 'Акция для первых 500 пользователей',
  promoBannerBody: 'Первые 100 зарегистрированных получают 12 месяцев Pro бесплатно. Следующие 400 — 1 месяц Pro бесплатно.',
  recentBooksTitle: 'Ваши сохранённые учебники',
  noBooksYet: 'Учебники пока не загружены.',
  uploadFirstBook: 'Загрузите первый PDF или фото страницы, чтобы начать.',
  booksTitle: 'Мои книги',
  booksSubtitle: 'Личная закрытая библиотека с автоматическим OCR и разбором глав.',
  searchBooksPlaceholder: 'Поиск по названию, автору или теме...',
  uploadDropLabel: 'Загрузить PDF-учебник или фото страницы',
  uploadFormatsHint: 'Поддерживаются PDF, PNG, JPG и WEBP до 1 ГБ. Быстрая потоковая загрузка и OCR.',
  uploadingStatus: 'Загрузка в личное хранилище...',
  extractingStatus: 'Распознавание текста и глав (OCR)...',
  readyStatus: 'Готово',
  errorStatus: 'Ошибка',
  levelSchool: 'Школа',
  levelLyceum: 'Лицей',
  levelUniversity: 'Университет',
  inferredLevelLabel: 'Определённый уровень',
  topicsLabel: 'Темы',
  resumeLesson: 'Открыть урок',
  replaceFile: 'Заменить файл',
  deleteBook: 'Удалить',
  confirmDeleteBook: 'Удалить этот учебник и извлечённые данные?',
  lessonSelectBookFirst: 'Выберите книгу и тему в разделе «Мои книги», чтобы начать урок.',
  lessonTitle: 'Интерактивный урок',
  masteryTitle: 'Порог усвоения 95%',
  masteryUnlockRule: 'Для открытия следующей темы требуется не менее 95% усвоения',
  masteryUnlocked: 'Открыто (достигнуто 95%+)',
  masteryLocked: 'Закрыто до 95%',
  weakSkillsTitle: 'Зоны роста',
  noWeakSkills: 'Слабые навыки пока не выявлены.',
  pillarConcept: 'Понимание сути',
  pillarExamples: 'Новые примеры',
  pillarIndependent: 'Самостоятельность',
  pillarApplication: 'Применение',
  personaPatient: 'Терпеливый и поддерживающий',
  personaDiagnostic: 'Сфокусированный и точный',
  personaFirm: 'Строгий и дисциплинированный',
  tutorThinking: 'Анализ учебника и ответа...',
  tutorListening: 'Слушаю вас...',
  tutorSpeaking: 'Говорит...',
  tutorIdle: 'Ожидает ваш ответ',
  voiceStart: 'Включить голос',
  voiceStop: 'Остановить голос',
  voiceMute: 'Выкл. микрофон',
  voiceUnmute: 'Вкл. микрофон',
  voiceInterrupt: 'Прервать',
  voiceRepeat: 'Повторить',
  switchToText: 'Текстовый режим',
  micPermissionError: 'Доступ к микрофону отклонён или недоступен. Продолжаем в текстовом режиме.',
  messagePlaceholder: 'Напишите ответ, попросите другой пример или объясните своими словами...',
  sendBtn: 'Отправить',
  generateNotesBtn: 'Сохранить конспект',
  savedNotesTab: 'Конспекты',
  lessonChatTab: 'Урок с AI',
  noteConcepts: 'Ключевые понятия',
  noteDefinitions: 'Определения',
  noteFormulas: 'Формулы',
  noteExamples: 'Примеры',
  noteMistakes: 'Частые ошибки',
  noteRecap: 'Краткий итог',
  noNotesYet: 'Конспектов по этой теме пока нет. Нажмите «Сохранить конспект» после занятия.',
  profileTitle: 'Профиль и подписка',
  publicIdLabel: 'Постоянный 12-значный публичный ID',
  copyId: 'Копировать ID',
  copiedId: 'Скопировано',
  accountInfoTitle: 'Данные аккаунта',
  currentPlanLabel: 'Текущий тариф',
  planFree: 'FREE',
  planPro: 'PRO',
  promoStatusLabel: 'Стартовая акция',
  promoTop100Desc: 'Первые 100 пользователей — 12 месяцев Pro бесплатно',
  promoNext400Desc: 'Первые 500 пользователей — 1 месяц Pro бесплатно',
  promoStandardDesc: 'Стандартная регистрация',
  planExpiresLabel: 'Действует до',
  plansCompareTitle: 'Тарифные планы',
  freePlanDesc: 'Личная библиотека, адаптивный учитель, порог 95%, базовый голос и конспекты.',
  proPlanDesc: 'Расширенная библиотека, длительные голосовые уроки, полная история и глубокий анализ.',
  requestProTitle: 'Перейти на Pro',
  requestProSubtitle: 'Отправьте запрос с вашим 12-значным ID или свяжитесь с администратором в Telegram.',
  selectBillingPeriod: 'Выберите период',
  monthlyLabel: 'Месяц',
  yearlyLabel: 'Год',
  requestNotePlaceholder: 'Комментарий для администратора...',
  submitProRequest: 'Отправить запрос на Pro',
  proRequestSent: 'Запрос на Pro отправлен администратору.',
  openTelegramBtn: 'Написать в Telegram',
  telegramNotConfigured: 'Контакт Telegram ещё не настроен суперадминистратором.',
  adminTitle: 'Панель суперадминистратора',
  adminSearchPlaceholder: 'Поиск по 12-значному ID...',
  adminSearchBtn: 'Найти',
  adminUserNotFound: 'Пользователь с таким 12-значным ID не найден.',
  adminAssignPro: 'Выдать Pro',
  adminAssignFree: 'Сбросить на Free',
  adminExtendDays: 'Продлить (дней)',
  adminRevoke: 'Отозвать Pro',
  adminSettingsTitle: 'Настройки платформы и цены',
  adminSaveSettings: 'Сохранить настройки',
  adminSettingsSaved: 'Настройки платформы сохранены.',
  adminRequestsTitle: 'Запросы на Pro',
  adminApprove: 'Одобрить',
  adminReject: 'Отклонить',
  adminLogsTitle: 'История подписок',
  adminTelegramLabel: 'Telegram-ник админа (без @)',
  streakTitle: 'Ежедневная серия усвоения',
  streakDaysUnit: 'дн.',
  streakBestLabel: 'Рекорд',
  streakCompletedToday: 'Цель дня (95%+) выполнена',
  streakAtRisk: 'Наберите 95%+ по теме сегодня, чтобы сохранить серию',
  streakStartHint: 'Достигните 95% по любой теме, чтобы начать ежедневную серию',
  streakLast7Days: 'Последние 7 дней',
  unlimitedBooksLabel: 'Безлимит книг',
  superAdminLabel: 'Суперадмин',
  schoolLibraryBadge: 'Школьный учебник',
  allGradesLabel: 'Все классы',
  allSubjectsLabel: 'Все предметы',
  gradeSuffix: 'класс',
  progressChartsTitle: 'Графики прогресса',
  progressChartsSubtitle: 'Динамика усвоения материала, частота занятий и завершение тем.',
  chartRange7d: '7 дн.',
  chartRange14d: '14 дн.',
  chartRange30d: '30 дн.',
  kpiAvgMastery: 'Среднее усвоение',
  kpiActiveDays: 'Активные дни',
  kpiTopicsMastered: 'Освоено тем (95%+)',
  chartMasteryOverTimeTitle: 'Прогресс усвоения во времени',
  chartMasteryOverTimeDesc: 'Динамика уровня усвоения к порогу 95% для открытия новой темы',
  chartFrequencyTitle: 'Частота уроков',
  chartFrequencyDesc: 'Ежедневное число занятий и ответов с AI-учителем',
  chartTopicCompletionTitle: 'Завершение тем',
  chartTopicCompletionDesc: 'Темы, освоенные на 95%+, в процессе и не начатые по активным учебникам',
  chartMasteryTargetLabel: 'Порог 95%',
  chartSessionsLabel: 'Уроки',
  chartInteractionsLabel: 'Ответы',
  chartStatusMastered: 'Освоено',
  chartStatusInProgress: 'В процессе',
  chartStatusNotStarted: 'Не начато',
  chartEmptyTitle: 'Активность по урокам пока не зафиксирована',
  chartEmptyBody: 'Пройдите занятие по любой теме учебника, чтобы здесь появились графики прогресса.',
  listenTutorBtn: 'Слушать',
  stopAudioBtn: 'Остановить',
  autoSpeakLabel: 'Озвучивать ответы учителя',
  micUnavailableNotice: 'Микрофон недоступен — голосовой учитель работает в режиме аудио + текст.',
  practiceLevelLabel: 'Уровень практики',
  topicSelectorLabel: 'Выбор темы',
  skipTopicBtn: 'Пропустить тему',
  freePracticeOn: 'Свободный выбор тем: ВКЛ',
  freePracticeOff: 'Свободный выбор тем: ВЫКЛ',
  voiceSettingsBtn: 'Настройки голоса',
  voiceSettingsTitle: 'Настройки голоса',
  voiceSettingsSubtitle: 'Управляйте автовоспроизведением речи и выберите голосовую модель AI-учителя.',
  voiceAutoPlayTitle: 'Автоозвучка текста (TTS)',
  voiceAutoPlayDesc: 'Автоматически озвучивать каждый новый ответ учителя.',
  voiceModelLabel: 'Голосовая модель AI-учителя',
  voiceModelHint: 'Применяется и к озвучке сообщений, и к живому голосовому диалогу.',
  voicePreviewBtn: 'Прослушать',
  voicePreviewingBtn: 'Играет',
  voiceSelectedLabel: 'Выбрано',
  voiceDoneBtn: 'Готово',
  bookSelectorLabel: 'Выбор книги',
  exportPdfBtn: 'Скачать PDF',
  exportingPdfBtn: 'Создание PDF...',
  pdfTopicSummaryTitle: 'Краткое содержание темы',
  pdfKeyTermsTitle: 'Ключевые термины',
  pdfSavedNotesTitle: 'Сохранённые конспекты урока',
  pdfDiscussionTitle: 'Ход урока и вопросы',
  pdfStudentLabel: 'Ученик',
  pdfTutorLabel: 'Ustoz AI',
  pdfExportedAtLabel: 'Экспортировано для офлайн-обучения',
  pdfPageLabel: 'Страница',
  dailyGoalTitle: 'Ежедневная цель обучения',
  dailyGoalSubtitle: 'Установите дневную цель и отслеживайте прогресс за последние 14 дней.',
  dailyGoalTypeLabel: 'Тип цели',
  dailyGoalTypeMinutes: 'Минут / день',
  dailyGoalTypeTopics: 'Тем / день',
  dailyGoalTargetLabel: 'Дневная цель',
  dailyGoalMinutesUnit: 'мин',
  dailyGoalTopicsUnit: 'тем',
  dailyGoalSaveBtn: 'Сохранить цель',
  dailyGoalSavedBadge: 'Сохранено',
  dailyGoalTodayProgress: 'Прогресс за сегодня',
  dailyGoalCompletedLabel: 'Цель дня выполнена!',
  dailyGoalRemainingLabel: 'осталось сегодня',
  dailyGoalChartTitle: 'Выполнение цели дня (14 дней)',
  dailyGoalChartDesc: 'Ежедневная активность в сравнении с вашей целью',
  dailyGoalTargetLineLabel: 'Цель дня',
  dailyGoalHitDaysLabel: 'Дней с целью',
  personalBooksLabel: 'Личные',
  personalBooksBadge: 'Личная книга',
  personalBooksEmpty: 'В разделе личных книг пока нет загруженных учебников.',
  srsTitle: 'Ежедневное повторение (SRS)',
  srsSubtitle: 'Темы, рекомендованные к повторению сегодня по вашей истории усвоения и кривой забывания.',
  srsDueTodayLabel: 'На сегодня',
  srsOverdueLabel: 'Просрочено',
  srsUpcomingLabel: 'Скоро',
  srsAvgRetentionLabel: 'Память',
  srsIntervalLabel: 'Интервал',
  srsRetentionLabel: 'Удержание',
  srsReviewNowBtn: 'Повторить',
  srsActiveTopicBadge: 'Изучается',
  srsSnoozeBtn: 'Повторил',
  srsStatusDueToday: 'Сегодня',
  srsDaysSuffix: 'дн.',
  srsUpcomingBadge: 'Далее',
  srsReasonLowMastery: 'Укрепить усвоение',
  srsReasonWeakSkills: 'Закрепить слабые места',
  srsReasonRetention: 'Проверка памяти',
  srsReasonScheduled: 'Плановое повторение',
  srsEmptyTitle: 'Очередь повторений пуста',
  srsEmptyBody: 'Пройдите урок по любой теме, чтобы система сформировала расписание интервального повторения.',
  voiceCommandsBtn: 'Голосовые команды',
  voiceCommandsTitle: 'Справочник голосовых команд',
  voiceCommandsSubtitle: 'Говорите естественно во время голосового урока или отправьте любую команду учителю напрямую.',
  voiceCommandsFlowTitle: 'Как работает голосовой режим',
  voiceCommandsStep1Title: '1. Говорите свободно',
  voiceCommandsStep1Desc: 'Нажмите «Включить голос» и говорите на выбранном языке.',
  voiceCommandsStep2Title: '2. Сверка с учебником',
  voiceCommandsStep2Desc: 'Ustoz AI сопоставляет речь с текущей темой и формулами.',
  voiceCommandsStep3Title: '3. Мгновенный отклик',
  voiceCommandsStep3Desc: 'Перебивайте в любой момент, чтобы уточнить или ответить.',
  voiceCommandsFilterAll: 'Все',
  voiceCommandsCatNavigation: 'Ход урока',
  voiceCommandsCatStudy: 'Объяснения',
  voiceCommandsCatControls: 'Управление',
  voiceCommandsSayLabel: 'Скажите',
  voiceCommandsTryBtn: 'Попробовать',
  voiceCommandsLiveOnlyHint: 'Только при активном голосе',
  voiceCommandsTip: 'Совет: Точные формулировки не обязательны — AI понимает естественную речь, а если заговорить во время ответа, звук поставится на паузу.',
  peerTitle: 'Сравнение с другими учениками',
  peerSubtitle: 'Сравнение вашего среднего усвоения со средним прогрессом других учеников по тем же учебникам.',
  peerYourAvgLabel: 'Ваш средний',
  peerOthersAvgLabel: 'Средний учеников',
  peerDifferenceLabel: 'Разница',
  peerBooksComparedLabel: 'Сравниваемых книг',
  peerStudentsUnit: 'учеников',
  peerStandingAhead: 'Выше среднего',
  peerStandingOnPar: 'На уровне среднего',
  peerStandingBehind: 'Ниже среднего',
  peerStandingNoPeers: 'Пока нет данных других учеников',
  peerYouBarLabel: 'Вы',
  peerOthersBarLabel: 'Среднее других учеников',
  peerEmptyTitle: 'Пока нет прогресса для сравнения',
  peerEmptyBody: 'Изучите темы любого учебника, чтобы сравнить свои результаты с другими учениками.',
  searchMatchesCountLabel: 'книг найдено',
  searchMatchedTopicsLabel: 'Найденные темы',
  searchClearBtn: 'Очистить',
  onlineImportTabUpload: 'Загрузить файл',
  onlineImportTabWeb: 'Скачать из интернета',
  onlineSearchTitle: 'Найдите книгу в онлайн-библиотеках или вставьте прямую ссылку',
  onlineSearchPlaceholder: 'Поиск книги или автора в сети (напр., Physics, Algebra)...',
  onlineSearchBtn: 'Найти в сети',
  onlineSearchingBtn: 'Поиск...',
  onlineUrlLabel: 'Или импортируйте по прямой ссылке на PDF / TXT',
  onlineUrlPlaceholder: 'https://example.com/textbook.pdf',
  onlineImportBtn: 'Импорт по URL',
  onlineImportingBtn: 'Загрузка...',
  onlineSaveToLibraryBtn: 'Добавить в «Мои книги»',
  onlineDownloadFileBtn: 'Скачать файл',
  onlineNoResults: 'Подходящие книги для скачивания в сети не найдены.',
  onlineEmptyHint: 'Ищите книги в открытых библиотеках или вставьте ссылку PDF/TXT, чтобы сохранить в «Личные» или скачать на устройство.',
  onlineImportedSuccess: 'Книга загружена из интернета и сохранена в раздел «Личные».',
  flashcardsTab: 'Флеш-карточки',
  flashcardsTitle: 'Карточки по главе',
  flashcardsSubtitle: 'Набор для быстрого повторения ключевых терминов и формул текущей главы.',
  flashcardChapterLabel: 'Глава',
  flashcardFrontLabel: 'Термин / Понятие',
  flashcardBackLabel: 'Определение и пояснение',
  flashcardFlipBtn: 'Перевернуть',
  flashcardKnownBtn: 'Знаю',
  flashcardAgainBtn: 'Повторить',
  flashcardPrevBtn: 'Назад',
  flashcardNextBtn: 'Далее',
  flashcardShuffleBtn: 'Перемешать',
  flashcardResetBtn: 'Начать заново',
  flashcardAiRefreshBtn: 'Уточнить с ИИ',
  flashcardAiRefreshingBtn: 'Извлечение...',
  flashcardFilterAll: 'Все карточки',
  flashcardFilterReview: 'На повторение',
  flashcardEmpty: 'В этой главе пока не найдено ключевых терминов.',
  flashcardCompleteTitle: 'Карточки главы пройдены!',
  flashcardCompleteBody: 'Вы успешно повторили все термины и формулы этой главы.',
  flashcardKnownCountLabel: 'освоено',
  flashcardListenBtn: 'Озвучить',
  flashcardReturnLessonBtn: 'К уроку',
  reminderTitle: 'Напоминания об учёбе (FCM Push)',
  reminderSubtitle: 'Персонализированные push-уведомления на основе дневной цели и расписания повторений SRS.',
  reminderEnableBtn: 'Включить push-уведомления',
  reminderDisableBtn: 'Приостановить',
  reminderTimeLabel: 'Время ежедневного напоминания',
  reminderTestBtn: 'Отправить тест',
  reminderSendingBtn: 'Отправка...',
  reminderPreviewLabel: 'Сегодняшнее персональное напоминание',
  reminderStatusFcm: 'FCM Push активен',
  reminderStatusBrowser: 'Браузерный Push активен',
  reminderStatusBlocked: 'Уведомления заблокированы в браузере',
  reminderStatusOff: 'Напоминания отключены',
  reminderVapidHint: 'Уведомления в браузере готовы. Добавьте VITE_FIREBASE_VAPID_KEY для фоновых FCM-токенов.',
  reminderOpenTopicBtn: 'Открыть рекомендуемую тему',
  reminderToastDismiss: 'Закрыть',
  reminderSentFcmFeedback: 'Отправлено через Firebase Cloud Messaging.',
  reminderSentBrowserFeedback: 'Отправлено через push-уведомление браузера.',
  reminderPermissionDenied: 'Доступ к уведомлениям отклонён. Разрешите уведомления в настройках сайта.',
  adminPassingScoreLabel: 'Порог прохождения (%)',
  adminPassingScoreHint: 'Минимальный процент усвоения (50–100%) для открытия следующей темы учебника.',
};

const DICTIONARIES: Record<AppLanguage, TranslationDictionary> = {
  'uz-latn': UZ_LATN,
  'uz-cyrl': UZ_CYRL,
  ru: RU,
  en: EN,
};

export function getTranslations(language: AppLanguage): TranslationDictionary {
  return DICTIONARIES[language] ?? EN;
}

export function getLanguageDisplayName(language: AppLanguage): string {
  switch (language) {
    case 'uz-latn':
      return 'Uzbek (Latin script)';
    case 'uz-cyrl':
      return 'Uzbek (Cyrillic script)';
    case 'ru':
      return 'Russian';
    case 'en':
    default:
      return 'English';
  }
}
