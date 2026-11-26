import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AudioWaveform,
  BookOpen,
  CheckCircle2,
  Download,
  FilePlus2,
  Lock,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  SkipForward,
  SlidersHorizontal,
  Square,
  Unlock,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SrsReviewPanel } from '../components/SrsReviewPanel';
import { FlashcardDeckPanel } from '../components/FlashcardDeckPanel';
import { TutorAvatar } from '../components/TutorAvatar';
import { VoiceCommandsModal } from '../components/VoiceCommandsModal';
import { VoiceSettingsModal } from '../components/VoiceSettingsModal';
import { addTodayStudySeconds } from '../lib/dailyGoal';
import { extractChapterFlashcards, findChapterForTopic } from '../lib/flashcards';
import { exportLessonToPdf } from '../lib/lessonPdfExport';
import { isSchoolCatalogBook } from '../lib/schoolTextbooks';
import type { VoiceCommandItem } from '../lib/voiceCommands';
import {
  loadVoiceSettings,
  saveVoiceSettings,
} from '../lib/voiceSettings';
import {
  canUnlockNextTopic,
  getExpressionForPersona,
} from '../lib/mastery';
import {
  buildLessonId,
  LiveVoiceClient,
  requestNotesGeneration,
  requestTutorSpeech,
  requestTutorTurn,
  saveLessonNote,
  saveLessonSession,
  subscribeBookLessons,
  subscribeLesson,
  subscribeTopicNotes,
} from '../services/tutorService';
import {
  ensureSchoolBookInFirestore,
  updateBookProgress,
} from '../services/bookService';
import type { TranslationDictionary } from '../lib/i18n';
import type {
  AppLanguage,
  AvatarExpression,
  BookRecord,
  BookTopic,
  EducationLevel,
  LessonMessage,
  LessonNote,
  LessonSession,
  TutorVoiceName,
  UserProfile,
} from '../types';
import { SAMPLE_LESSONS, SAMPLE_NOTES } from '../lib/sampleBook';

interface LessonsPageProps {
  uid: string | null;
  isPreviewMode: boolean;
  profile: UserProfile | null;
  books: BookRecord[];
  selectedBookId: string | null;
  selectedTopicId: string | null;
  autoStartVoice?: boolean;
  language: AppLanguage;
  onSelectBookTopic: (bookId: string, topicId: string) => void;
  onGoToBooks: () => void;
  onMasteryAchieved?: () => void;
  allLessons?: LessonSession[];
  previewLessons?: Record<string, LessonSession>;
  onPreviewLessonUpdate?: (lesson: LessonSession) => void;
  passingScore?: number;
  t: TranslationDictionary;
}

export const LessonsPage: React.FC<LessonsPageProps> = ({
  uid,
  isPreviewMode,
  books,
  selectedBookId,
  selectedTopicId,
  autoStartVoice,
  language,
  onSelectBookTopic,
  onGoToBooks,
  onMasteryAchieved,
  allLessons,
  previewLessons,
  onPreviewLessonUpdate,
  passingScore = 95,
  t,
}) => {
  const book = useMemo(
    () => books.find((b) => b.bookId === selectedBookId) || books[0] || null,
    [books, selectedBookId]
  );

  const flatTopics = useMemo<BookTopic[]>(() => {
    if (!book) return [];
    return book.chapters.flatMap((ch) => ch.topics || []);
  }, [book]);

  const activeTopic = useMemo<BookTopic | null>(() => {
    if (flatTopics.length === 0) return null;
    return flatTopics.find((tp) => tp.topicId === selectedTopicId) || flatTopics[0];
  }, [flatTopics, selectedTopicId]);

  const [lesson, setLesson] = useState<LessonSession | null>(null);
  const [notes, setNotes] = useState<LessonNote[]>([]);
  const [subTab, setSubTab] = useState<'chat' | 'notes' | 'flashcards'>('chat');
  const [inputText, setInputText] = useState('');
  const [thinking, setThinking] = useState(false);
  const [savingNotes, setSavingNotes] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [micNotice, setMicNotice] = useState<string | null>(null);

  // Practice level & topic skipping / selection controls
  const [practiceLevel, setPracticeLevel] = useState<EducationLevel>(
    book?.inferredLevel || 'lyceum'
  );
  const [freeTopicSelection, setFreeTopicSelection] = useState(true);

  // Tutor TTS & Voice Settings state (persisted in localStorage)
  const initialVoiceSettings = useMemo(() => loadVoiceSettings(), []);
  const [autoSpeak, setAutoSpeak] = useState<boolean>(initialVoiceSettings.autoSpeak);
  const [selectedVoice, setSelectedVoice] = useState<TutorVoiceName>(
    initialVoiceSettings.voiceName
  );
  const [voiceSettingsOpen, setVoiceSettingsOpen] = useState(false);
  const [voiceCommandsOpen, setVoiceCommandsOpen] = useState(false);
  const [previewingVoice, setPreviewingVoice] = useState<TutorVoiceName | null>(null);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const ttsAudioRef = useRef<HTMLAudioElement | null>(null);
  const ttsPulseTimerRef = useRef<number | null>(null);

  // Voice state
  const [voiceStatus, setVoiceStatus] = useState<
    'idle' | 'connecting' | 'listening' | 'speaking' | 'stopped' | 'error'
  >('idle');
  const [muted, setMuted] = useState(false);
  const [amplitude, setAmplitude] = useState(0);
  const [avatarExpr, setAvatarExpr] = useState<AvatarExpression>('warm');
  const voiceRef = useRef<LiveVoiceClient | null>(null);
  const pendingInputTranscriptRef = useRef('');
  const pendingOutputTranscriptRef = useRef('');
  const [liveInputPreview, setLiveInputPreview] = useState('');
  const [liveOutputPreview, setLiveOutputPreview] = useState('');

  // Store mastery status per topic for enforcing strict 95% gate across topics
  const [topicMasteryMap, setTopicMasteryMap] = useState<Record<string, number>>({});

  // Sync default practiceLevel when switching books
  useEffect(() => {
    if (book?.inferredLevel) {
      setPracticeLevel(book.inferredLevel);
    }
  }, [book?.bookId, book?.inferredLevel]);

  // Persist voice settings updates
  useEffect(() => {
    saveVoiceSettings({ autoSpeak, voiceName: selectedVoice });
  }, [autoSpeak, selectedVoice]);

  // Track active study time towards daily learning goal
  useEffect(() => {
    if (!book || !activeTopic) return;
    const timer = window.setInterval(() => {
      if (typeof document === 'undefined' || document.visibilityState === 'visible') {
        addTodayStudySeconds(15);
      }
    }, 15000);
    return () => window.clearInterval(timer);
  }, [book?.bookId, activeTopic?.topicId]);

  // Subscribe to active lesson in Firestore (or sample in preview mode)
  useEffect(() => {
    if (!book || !activeTopic) {
      setLesson(null);
      return;
    }

    if (isPreviewMode && !uid) {
      const sourceMap = previewLessons || SAMPLE_LESSONS;
      const masteryLookup: Record<string, number> = {};
      for (const item of Object.values(sourceMap)) {
        if (item.bookId === book.bookId) {
          masteryLookup[item.topicId] = item.masteryScore ?? 0;
        }
      }
      setTopicMasteryMap((prev) => ({ ...masteryLookup, ...prev }));
      const sample = sourceMap[activeTopic.topicId] || {
        lessonId: `preview_${book.bookId}_${activeTopic.topicId}`,
        ownerId: 'preview',
        bookId: book.bookId,
        topicId: activeTopic.topicId,
        topicTitle: activeTopic.title,
        inferredLevel: book.inferredLevel,
        language,
        masteryScore: 0,
        pillars: { concept: 0, examples: 0, independent: 0, application: 0 },
        unlockedNext: false,
        weakSkills: [],
        mistakeCount: 0,
        avoidanceCount: 0,
        personaState: 'early_patient',
        messages: [
          {
            id: `init_${activeTopic.topicId}`,
            role: 'tutor',
            text: `${activeTopic.title}: ${activeTopic.summary}\n\n${activeTopic.excerpt.slice(0, 320)}`,
            timestamp: new Date().toISOString(),
            personaState: 'early_patient',
          },
        ],
      };
      setLesson(sample);
      setNotes(SAMPLE_NOTES.filter((n) => n.bookId === book.bookId));
      return;
    }

    if (!uid) return;
    const unsubBookMastery = subscribeBookLessons(uid, book.bookId, (map) => {
      setTopicMasteryMap((prev) => ({ ...prev, ...map }));
    });
    const unsubLesson = subscribeLesson(uid, book.bookId, activeTopic.topicId, (docData) => {
      if (docData) {
        setLesson(docData);
        setTopicMasteryMap((prev) => ({
          ...prev,
          [activeTopic.topicId]: docData.masteryScore,
        }));
        setAvatarExpr(getExpressionForPersona(docData.personaState, docData.masteryScore, passingScore));
      } else {
        const fresh: LessonSession = {
          lessonId: buildLessonId(uid, book.bookId, activeTopic.topicId),
          ownerId: uid,
          bookId: book.bookId,
          topicId: activeTopic.topicId,
          topicTitle: activeTopic.title,
          inferredLevel: book.inferredLevel,
          language,
          masteryScore: 0,
          pillars: { concept: 0, examples: 0, independent: 0, application: 0 },
          unlockedNext: false,
          weakSkills: [],
          mistakeCount: 0,
          avoidanceCount: 0,
          personaState: 'early_patient',
          messages: [],
        };
        setLesson(fresh);
      }
    });

    const unsubNotes = subscribeTopicNotes(uid, book.bookId, (bookNotes) => {
      setNotes(bookNotes);
    });

    return () => {
      unsubBookMastery();
      unsubLesson();
      unsubNotes();
    };
  }, [uid, isPreviewMode, book, activeTopic, language]);

  const stopTtsPlayback = () => {
    if (ttsPulseTimerRef.current !== null) {
      window.clearInterval(ttsPulseTimerRef.current);
      ttsPulseTimerRef.current = null;
    }
    if (ttsAudioRef.current) {
      try {
        ttsAudioRef.current.pause();
        ttsAudioRef.current.currentTime = 0;
      } catch {
        // ignore audio reset error
      }
      ttsAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore synthesis cancel error
      }
    }
    setSpeakingMessageId(null);
    setPreviewingVoice(null);
    setAmplitude(0);
  };

  const speakTutorMessage = async (
    messageId: string,
    text: string,
    overrideVoice?: TutorVoiceName,
    isPreview = false
  ) => {
    const clean = text.trim();
    if (!clean) return;
    if (isPreview && overrideVoice && previewingVoice === overrideVoice) {
      stopTtsPlayback();
      return;
    }
    if (!isPreview && speakingMessageId === messageId) {
      stopTtsPlayback();
      return;
    }
    stopTtsPlayback();
    if (isPreview && overrideVoice) {
      setPreviewingVoice(overrideVoice);
    } else {
      setSpeakingMessageId(messageId);
    }
    let phase = 0;
    ttsPulseTimerRef.current = window.setInterval(() => {
      phase += 0.55;
      setAmplitude(0.35 + Math.abs(Math.sin(phase)) * 0.45);
    }, 90);

    try {
      const { audioBase64, mimeType } = await requestTutorSpeech({
        text: clean,
        language,
        voiceName: overrideVoice || selectedVoice,
      });
      const audio = new Audio(`data:${mimeType};base64,${audioBase64}`);
      ttsAudioRef.current = audio;
      audio.onended = () => {
        stopTtsPlayback();
      };
      audio.onerror = () => {
        stopTtsPlayback();
      };
      await audio.play();
    } catch {
      // Fallback to browser SpeechSynthesis when TTS endpoint or autoplay is blocked
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          const utterance = new SpeechSynthesisUtterance(clean.slice(0, 1200));
          utterance.lang =
            language === 'ru'
              ? 'ru-RU'
              : language === 'en'
                ? 'en-US'
                : 'uz-UZ';
          utterance.onend = () => stopTtsPlayback();
          utterance.onerror = () => stopTtsPlayback();
          window.speechSynthesis.speak(utterance);
          return;
        } catch {
          // ignore speechSynthesis failure
        }
      }
      stopTtsPlayback();
    }
  };

  // Cleanup live voice & TTS audio on unmount or topic change
  useEffect(() => {
    return () => {
      voiceRef.current?.stop();
      voiceRef.current = null;
      stopTtsPlayback();
    };
  }, [activeTopic?.topicId]);

  useEffect(() => {
    if (autoStartVoice && activeTopic && voiceStatus === 'idle') {
      void startVoiceSession();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStartVoice, activeTopic?.topicId]);

  const srsLessons = useMemo<LessonSession[]>(() => {
    const base = allLessons || Object.values(previewLessons || {});
    if (!lesson) return base;
    const key = `${lesson.bookId}::${lesson.topicId}`;
    const filtered = base.filter((item) => `${item.bookId}::${item.topicId}` !== key);
    return [lesson, ...filtered];
  }, [allLessons, previewLessons, lesson]);

  if (!book || !activeTopic) {
    return (
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-10 text-center space-y-4">
        <BookOpen className="w-9 h-9 mx-auto text-zinc-400" />
        <p className="text-base font-medium text-zinc-900 dark:text-zinc-100">
          {t.lessonSelectBookFirst}
        </p>
        <button
          type="button"
          onClick={onGoToBooks}
          className="min-h-[42px] px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
        >
          {t.ctaBrowseBooks}
        </button>
      </div>
    );
  }

  const currentLesson: LessonSession = lesson || {
    lessonId: uid
      ? buildLessonId(uid, book.bookId, activeTopic.topicId)
      : `preview_${activeTopic.topicId}`,
    ownerId: uid || 'preview',
    bookId: book.bookId,
    topicId: activeTopic.topicId,
    topicTitle: activeTopic.title,
    inferredLevel: book.inferredLevel,
    language,
    masteryScore: 0,
    pillars: { concept: 0, examples: 0, independent: 0, application: 0 },
    unlockedNext: false,
    weakSkills: [],
    mistakeCount: 0,
    avoidanceCount: 0,
    personaState: 'early_patient',
    messages: [],
  };

  const activeTopicIndex = flatTopics.findIndex((tp) => tp.topicId === activeTopic.topicId);
  const nextTopicInBook =
    activeTopicIndex >= 0 && activeTopicIndex + 1 < flatTopics.length
      ? flatTopics[activeTopicIndex + 1]
      : null;

  const isTopicUnlocked = (index: number): boolean => {
    if (freeTopicSelection) return true;
    if (index === 0) return true;
    const prevTopic = flatTopics[index - 1];
    if (!prevTopic) return true;
    const prevScore =
      prevTopic.topicId === activeTopic.topicId
        ? currentLesson.masteryScore
        : topicMasteryMap[prevTopic.topicId] ?? 0;
    return canUnlockNextTopic(prevScore, passingScore);
  };

  const handleSkipToNextTopic = () => {
    setFreeTopicSelection(true);
    const target = nextTopicInBook || flatTopics[0];
    if (target && target.topicId !== activeTopic.topicId) {
      onSelectBookTopic(book.bookId, target.topicId);
    }
  };

  const personaLabel =
    currentLesson.personaState === 'firm_concise'
      ? t.personaFirm
      : currentLesson.personaState === 'focused_diagnostic'
        ? t.personaDiagnostic
        : t.personaPatient;

  const avatarStateLabel = thinking
    ? t.tutorThinking
    : voiceStatus === 'listening'
      ? t.tutorListening
      : voiceStatus === 'speaking' || speakingMessageId !== null
        ? t.tutorSpeaking
        : t.tutorIdle;

  const sendTurn = async (text: string, requestRepeat = false) => {
    if (thinking) return;
    if (!requestRepeat && !text.trim()) return;
    setError(null);

    const voiceActiveNow =
      voiceStatus === 'connecting' ||
      voiceStatus === 'listening' ||
      voiceStatus === 'speaking';

    if (voiceActiveNow && !requestRepeat && voiceRef.current) {
      const studentMsg: LessonMessage = {
        id: `stu_${Date.now()}`,
        role: 'student',
        text: text.trim(),
        timestamp: new Date().toISOString(),
        isVoice: true,
      };
      setLesson({ ...currentLesson, messages: [...currentLesson.messages, studentMsg] });
      setInputText('');
      voiceRef.current.sendPrompt(text.trim());
      return;
    }

    setThinking(true);

    const updatedHistory: LessonMessage[] = requestRepeat
      ? [...currentLesson.messages]
      : [
          ...currentLesson.messages,
          {
            id: `stu_${Date.now()}`,
            role: 'student',
            text: text.trim(),
            timestamp: new Date().toISOString(),
          },
        ];

    if (!requestRepeat) setInputText('');

    try {
      const response = await requestTutorTurn({
        bookTitle: book.title,
        topicTitle: activeTopic.title,
        topicExcerpt: activeTopic.excerpt || book.extractedText.slice(0, 8000),
        keyTerms: activeTopic.keyTerms || [],
        formulas: activeTopic.formulas || [],
        examples: activeTopic.examples || [],
        inferredLevel: practiceLevel,
        language,
        studentMessage: text.trim(),
        history: updatedHistory,
        pillars: currentLesson.pillars,
        mistakeCount: currentLesson.mistakeCount,
        avoidanceCount: currentLesson.avoidanceCount,
        requestRepeat,
        passingMasteryPercent: passingScore,
      });

      const tutorMsgId = `tut_${Date.now()}`;
      const nextMessages: LessonMessage[] = [
        ...updatedHistory,
        {
          id: tutorMsgId,
          role: 'tutor',
          text: response.tutorReply,
          timestamp: new Date().toISOString(),
          personaState: response.personaState,
        },
      ];

      const nextLesson: LessonSession = {
        ...currentLesson,
        inferredLevel: practiceLevel,
        language,
        masteryScore: response.masteryScore,
        pillars: response.pillars,
        unlockedNext: response.unlockedNext,
        weakSkills: response.weakSkills,
        mistakeCount: response.mistakeCount,
        avoidanceCount: response.avoidanceCount,
        personaState: response.personaState,
        messages: nextMessages,
      };

      setLesson(nextLesson);
      setAvatarExpr(response.avatarExpression);
      setTopicMasteryMap((prev) => ({
        ...prev,
        [activeTopic.topicId]: response.masteryScore,
      }));

      if (autoSpeak && response.tutorReply.trim()) {
        void speakTutorMessage(tutorMsgId, response.tutorReply);
      }

      if (uid) {
        await ensureSchoolBookInFirestore(uid, book);
        const isNew = currentLesson.messages.length === 0 && !currentLesson.createdAt;
        await saveLessonSession(nextLesson, isNew);
        await updateBookProgress(book.bookId, activeTopic.topicId, response.masteryScore);
      } else {
        onPreviewLessonUpdate?.({
          ...nextLesson,
          updatedAt: new Date().toISOString(),
        });
      }
      if (response.unlockedNext) {
        onMasteryAchieved?.();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not reach AI tutor.');
    } finally {
      setThinking(false);
    }
  };

  const startVoiceSession = async () => {
    setError(null);
    setMicNotice(null);
    stopTtsPlayback();
    voiceRef.current?.stop();

    const client = new LiveVoiceClient({
      onStatus: (s) => setVoiceStatus(s),
      onAudioAmplitude: (lvl) => setAmplitude(lvl),
      onInputTranscript: (chunk) => {
        pendingInputTranscriptRef.current += chunk;
        setLiveInputPreview(pendingInputTranscriptRef.current.trim());
      },
      onOutputTranscript: (chunk) => {
        pendingOutputTranscriptRef.current += chunk;
        setLiveOutputPreview(pendingOutputTranscriptRef.current.trim());
      },
      onMicUnavailable: () => {
        setMicNotice(t.micUnavailableNotice);
      },
      onError: (msg) => {
        setError(msg);
        setVoiceStatus('error');
      },
    });
    voiceRef.current = client;

    try {
      await client.start({
        bookTitle: book.title,
        topicTitle: activeTopic.title,
        topicExcerpt: activeTopic.excerpt || book.extractedText.slice(0, 8000),
        inferredLevel: practiceLevel,
        language,
        personaState: currentLesson.personaState,
        voiceName: selectedVoice,
        passingMasteryPercent: passingScore,
        initialPrompt: `Greet the student briefly and start teaching "${activeTopic.title}" step by step at ${practiceLevel} level with a clear explanation and one check question.`,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Voice start failed.');
      setVoiceStatus('error');
    }
  };

  const stopVoiceSession = () => {
    voiceRef.current?.stop();
    voiceRef.current = null;
    setVoiceStatus('stopped');
    setMicNotice(null);

    const userSpoken = pendingInputTranscriptRef.current.trim();
    const tutorSpoken = pendingOutputTranscriptRef.current.trim();
    pendingInputTranscriptRef.current = '';
    pendingOutputTranscriptRef.current = '';
    setLiveInputPreview('');
    setLiveOutputPreview('');

    if (userSpoken || tutorSpoken) {
      const appended: LessonMessage[] = [...currentLesson.messages];
      if (userSpoken) {
        appended.push({
          id: `v_stu_${Date.now()}`,
          role: 'student',
          text: userSpoken,
          timestamp: new Date().toISOString(),
          isVoice: true,
        });
      }
      if (tutorSpoken) {
        appended.push({
          id: `v_tut_${Date.now() + 1}`,
          role: 'tutor',
          text: tutorSpoken,
          timestamp: new Date().toISOString(),
          personaState: currentLesson.personaState,
          isVoice: true,
        });
      }
      const nextLesson = { ...currentLesson, inferredLevel: practiceLevel, messages: appended };
      setLesson(nextLesson);
      if (uid) {
        void saveLessonSession(nextLesson, !currentLesson.createdAt);
      } else {
        onPreviewLessonUpdate?.({
          ...nextLesson,
          updatedAt: new Date().toISOString(),
        });
      }
    }
  };

  const handleGenerateNotes = async () => {
    setError(null);
    setSavingNotes(true);
    try {
      const generated = await requestNotesGeneration({
        bookTitle: book.title,
        topicTitle: activeTopic.title,
        topicExcerpt: activeTopic.excerpt || book.extractedText.slice(0, 8000),
        language,
        history: currentLesson.messages,
        weakSkills: currentLesson.weakSkills,
      });

      const note: LessonNote = {
        noteId: `note_${(uid || 'preview').slice(0, 8)}_${activeTopic.topicId}_${Date.now()}`,
        ownerId: uid || 'preview',
        bookId: book.bookId,
        bookTitle: book.title,
        topicId: activeTopic.topicId,
        topicTitle: activeTopic.title,
        language,
        ...generated,
        masteryAtSave: currentLesson.masteryScore,
      };

      if (uid) {
        await ensureSchoolBookInFirestore(uid, book);
        await saveLessonNote(note);
      } else {
        setNotes((prev) => [note, ...prev]);
      }
      setSubTab('notes');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate notes.');
    } finally {
      setSavingNotes(false);
    }
  };

  const handleExportPdf = async () => {
    setError(null);
    setExportingPdf(true);
    try {
      await exportLessonToPdf({
        book,
        topic: activeTopic,
        lesson: currentLesson,
        notes,
        practiceLevel,
        language,
        t,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF export failed.');
    } finally {
      setExportingPdf(false);
    }
  };

  const levelBadge =
    book.inferredLevel === 'school'
      ? t.levelSchool
      : book.inferredLevel === 'university'
        ? t.levelUniversity
        : t.levelLyceum;

  const activeNotes = notes.filter((n) => n.topicId === activeTopic.topicId);
  const activeChapter = findChapterForTopic(book.chapters, activeTopic.topicId);
  const chapterFlashcardCount = extractChapterFlashcards(activeChapter, notes).length;
  const voiceActive =
    voiceStatus === 'connecting' ||
    voiceStatus === 'listening' ||
    voiceStatus === 'speaking';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Sidebar on desktop, below active lesson on mobile */}
      <aside className="order-2 lg:order-1 lg:col-span-3 space-y-4">
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 space-y-3">
          <div className="space-y-1">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {t.inferredLevelLabel}: {levelBadge}
            </p>
            <h2 className="text-sm font-bold text-zinc-950 dark:text-white line-clamp-2">
              {book.title}
            </h2>
          </div>

          {/* Book Selector (switch directly to any textbook) */}
          <div className="space-y-1.5 pt-1 border-t border-zinc-100 dark:border-zinc-800">
            <label
              htmlFor="practice-book-selector"
              className="block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400"
            >
              {t.bookSelectorLabel}
            </label>
            <select
              id="practice-book-selector"
              data-testid="practice-book-selector"
              value={book.bookId}
              onChange={(e) => {
                const nextBook = books.find((b) => b.bookId === e.target.value);
                if (nextBook) {
                  const firstTopic = nextBook.chapters?.[0]?.topics?.[0]?.topicId || '';
                  onSelectBookTopic(nextBook.bookId, nextBook.lastTopicId || firstTopic);
                }
              }}
              className="w-full h-9 px-2.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs text-zinc-950 dark:text-white"
            >
              <optgroup label={t.schoolLibraryBadge}>
                {books
                  .filter((b) => isSchoolCatalogBook(b))
                  .map((b) => (
                    <option key={b.bookId} value={b.bookId}>
                      {b.title}
                    </option>
                  ))}
              </optgroup>
              {books.some((b) => !isSchoolCatalogBook(b)) && (
                <optgroup label={t.personalBooksLabel}>
                  {books
                    .filter((b) => !isSchoolCatalogBook(b))
                    .map((b) => (
                      <option key={b.bookId} value={b.bookId}>
                        {b.title}
                      </option>
                    ))}
                </optgroup>
              )}
            </select>
          </div>

          {/* Practice Level Selector */}
          <div className="space-y-1.5 pt-1 border-t border-zinc-100 dark:border-zinc-800">
            <span className="block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
              {t.practiceLevelLabel}
            </span>
            <div
              role="group"
              aria-label={t.practiceLevelLabel}
              data-testid="practice-level-selector"
              className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800"
            >
              {(
                [
                  { id: 'school' as EducationLevel, label: t.levelSchool },
                  { id: 'lyceum' as EducationLevel, label: t.levelLyceum },
                  { id: 'university' as EducationLevel, label: t.levelUniversity },
                ]
              ).map((lvl) => (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => setPracticeLevel(lvl.id)}
                  aria-pressed={practiceLevel === lvl.id}
                  className={`py-1.5 px-1 rounded-md text-[11px] font-medium transition-colors truncate ${
                    practiceLevel === lvl.id
                      ? 'bg-white dark:bg-zinc-800 text-blue-600 dark:text-blue-400 font-semibold shadow-xs'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                >
                  {lvl.label}
                </button>
              ))}
            </div>
          </div>

          {/* Topic Selector & Free Topic Selection / Skip Toggle */}
          <div className="space-y-2 pt-1 border-t border-zinc-100 dark:border-zinc-800">
            <label
              htmlFor="practice-topic-selector"
              className="block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400"
            >
              {t.topicSelectorLabel}
            </label>
            <select
              id="practice-topic-selector"
              data-testid="practice-topic-selector"
              value={activeTopic.topicId}
              onChange={(e) => {
                setFreeTopicSelection(true);
                onSelectBookTopic(book.bookId, e.target.value);
              }}
              className="w-full h-9 px-2.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs text-zinc-950 dark:text-white"
            >
              {book.chapters.map((ch) => (
                <optgroup key={ch.chapterId} label={ch.title}>
                  {(ch.topics || []).map((tp) => (
                    <option key={tp.topicId} value={tp.topicId}>
                      {tp.title}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>

            <div className="flex flex-col gap-1.5">
              <button
                type="button"
                data-testid="toggle-free-practice"
                onClick={() => setFreeTopicSelection((prev) => !prev)}
                aria-pressed={freeTopicSelection}
                className={`w-full px-2.5 py-1.5 rounded-lg border text-[11px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors ${
                  freeTopicSelection
                    ? 'border-blue-600 dark:border-blue-400 bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300'
                    : 'border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/60'
                }`}
              >
                {freeTopicSelection ? (
                  <Unlock className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                )}
                <span className="truncate">
                  {freeTopicSelection ? t.freePracticeOn : t.freePracticeOff}
                </span>
              </button>

              {flatTopics.length > 1 && (
                <button
                  type="button"
                  data-testid="skip-topic-btn"
                  onClick={handleSkipToNextTopic}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/60 text-xs font-medium text-zinc-800 dark:text-zinc-200 inline-flex items-center justify-center gap-1.5"
                >
                  <SkipForward className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{t.skipTopicBtn}</span>
                </button>
              )}
            </div>
          </div>

          <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
            {(() => {
              let runningIdx = 0;
              return book.chapters.map((chapter) => (
                <div key={chapter.chapterId} className="space-y-1.5">
                  {book.chapters.length > 1 && (
                    <p className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 px-1 truncate">
                      {chapter.title}
                    </p>
                  )}
                  {(chapter.topics || []).map((topic) => {
                    const idx = runningIdx;
                    runningIdx += 1;
                    const unlocked = isTopicUnlocked(idx);
                    const isCurrent = topic.topicId === activeTopic.topicId;
                    const score =
                      isCurrent
                        ? currentLesson.masteryScore
                        : topicMasteryMap[topic.topicId] ?? 0;

                    return (
                      <button
                        key={topic.topicId}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => onSelectBookTopic(book.bookId, topic.topicId)}
                        className={`w-full text-left px-3 py-2.5 rounded-lg border text-xs flex items-center justify-between gap-2 transition-colors ${
                          isCurrent
                            ? 'border-blue-600 dark:border-blue-400 bg-blue-50/60 dark:bg-blue-950/30 text-zinc-950 dark:text-white font-semibold'
                            : unlocked
                              ? 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/60 text-zinc-800 dark:text-zinc-200'
                              : 'border-zinc-200/70 dark:border-zinc-800/70 opacity-60 cursor-not-allowed text-zinc-500'
                        }`}
                      >
                        <span className="truncate">{topic.title}</span>
                        {unlocked ? (
                          <span className="tabular-nums shrink-0 text-[11px] font-medium">
                            {score >= passingScore ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              `${score}%`
                            )}
                          </span>
                        ) : (
                          <Lock className="w-3.5 h-3.5 shrink-0" aria-label={t.masteryLocked} />
                        )}
                      </button>
                    );
                  })}
                </div>
              ));
            })()}
          </div>
        </div>

        {/* Mastery Breakdown */}
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-zinc-950 dark:text-white">
              {t.masteryTitle.replace(/95%/g, `${passingScore}%`)}
            </h3>
            <span
              data-testid="mastery-score"
              className="text-base font-bold tabular-nums text-blue-600 dark:text-blue-400"
            >
              {currentLesson.masteryScore}%
            </span>
          </div>

          <div className="h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                currentLesson.unlockedNext || currentLesson.masteryScore >= passingScore
                  ? 'bg-emerald-600'
                  : 'bg-blue-600'
              }`}
              style={{ width: `${currentLesson.masteryScore}%` }}
            />
          </div>

          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {(currentLesson.unlockedNext || currentLesson.masteryScore >= passingScore
              ? t.masteryUnlocked
              : t.masteryUnlockRule
            ).replace(/95%/g, `${passingScore}%`)}
          </p>

          <div className="space-y-2 pt-2 border-t border-zinc-100 dark:border-zinc-800 text-xs">
            {[
              { label: t.pillarConcept, value: currentLesson.pillars.concept },
              { label: t.pillarExamples, value: currentLesson.pillars.examples },
              { label: t.pillarIndependent, value: currentLesson.pillars.independent },
              { label: t.pillarApplication, value: currentLesson.pillars.application },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between gap-2">
                <span className="text-zinc-600 dark:text-zinc-400 truncate">{row.label}</span>
                <span className="font-mono font-medium tabular-nums text-zinc-900 dark:text-zinc-100">
                  {row.value}%
                </span>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 space-y-1.5">
            <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              {t.weakSkillsTitle}
            </p>
            {currentLesson.weakSkills.length === 0 ? (
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.noWeakSkills}</p>
            ) : (
              <ul className="space-y-1 text-xs text-zinc-600 dark:text-zinc-400 list-disc pl-4">
                {currentLesson.weakSkills.map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </aside>

      {/* Center + Right: SRS Review + Avatar + Conversation + Notes (First on mobile) */}
      <section className="order-1 lg:order-2 lg:col-span-9 space-y-5">
        <SrsReviewPanel
          variant="lessons"
          lessons={srsLessons}
          books={books}
          activeBookId={book.bookId}
          activeTopicId={activeTopic.topicId}
          passingScore={passingScore}
          onSelectTopic={(bId, tpId) => {
            setFreeTopicSelection(true);
            const target = books.find(
              (b) =>
                b.bookId === bId ||
                b.bookId.endsWith(`_${bId}`) ||
                bId.endsWith(`_${b.bookId}`)
            );
            onSelectBookTopic(target?.bookId || bId, tpId);
          }}
          t={t}
        />

        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Avatar & Voice Controls */}
          <div className="md:col-span-4 space-y-3">
            <TutorAvatar
              speaking={voiceStatus === 'speaking' || thinking || speakingMessageId !== null}
              listening={voiceStatus === 'listening'}
              thinking={thinking}
              personaState={currentLesson.personaState}
              expression={avatarExpr}
              amplitude={amplitude}
              personaLabel={personaLabel}
              stateLabel={avatarStateLabel}
            />

            <div className="flex flex-wrap gap-2">
              {!voiceActive ? (
                <button
                  type="button"
                  data-testid="start-voice-btn"
                  onClick={() => void startVoiceSession()}
                  className="flex-1 min-h-[40px] px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>{t.voiceStart}</span>
                </button>
              ) : (
                <button
                  type="button"
                  data-testid="stop-voice-btn"
                  onClick={stopVoiceSession}
                  className="flex-1 min-h-[40px] px-3 py-2 rounded-lg bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <Square className="w-3.5 h-3.5" />
                  <span>{t.voiceStop}</span>
                </button>
              )}

              {voiceActive && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      const next = !muted;
                      setMuted(next);
                      voiceRef.current?.setMuted(next);
                    }}
                    className="min-h-[40px] px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    {muted ? <MicOff className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    <span>{muted ? t.voiceUnmute : t.voiceMute}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => voiceRef.current?.interrupt()}
                    className="min-h-[40px] px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <VolumeX className="w-3.5 h-3.5" />
                    <span>{t.voiceInterrupt}</span>
                  </button>
                </>
              )}

              <button
                type="button"
                disabled={thinking}
                onClick={() => void sendTurn('', true)}
                className="min-h-[40px] px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.voiceRepeat}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                data-testid="toggle-auto-speak"
                onClick={() => {
                  const next = !autoSpeak;
                  setAutoSpeak(next);
                  if (!next) stopTtsPlayback();
                }}
                aria-pressed={autoSpeak}
                className={`w-full min-h-[36px] px-3 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center justify-between gap-2 transition-colors ${
                  autoSpeak
                    ? 'border-blue-600/40 bg-blue-50/70 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300'
                    : 'border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400'
                }`}
              >
                <span className="inline-flex items-center gap-1.5 truncate">
                  {autoSpeak ? <Volume2 className="w-3.5 h-3.5 shrink-0" /> : <VolumeX className="w-3.5 h-3.5 shrink-0" />}
                  <span className="truncate">{t.autoSpeakLabel}</span>
                </span>
                <span className="font-mono text-[11px] uppercase shrink-0">
                  {autoSpeak ? 'ON' : 'OFF'}
                </span>
              </button>

              <button
                type="button"
                data-testid="open-voice-settings-btn"
                onClick={() => setVoiceSettingsOpen(true)}
                className="w-full min-h-[36px] px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-medium inline-flex items-center justify-between gap-2 transition-colors"
              >
                <span className="inline-flex items-center gap-1.5 truncate">
                  <SlidersHorizontal className="w-3.5 h-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
                  <span className="truncate">{t.voiceSettingsBtn}</span>
                </span>
                <span
                  data-testid="active-voice-badge"
                  className="font-mono text-[11px] font-semibold text-blue-600 dark:text-blue-400 shrink-0"
                >
                  {selectedVoice}
                </span>
              </button>

              <button
                type="button"
                data-testid="open-voice-commands-btn"
                onClick={() => setVoiceCommandsOpen(true)}
                className="w-full min-h-[36px] px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-medium inline-flex items-center justify-between gap-2 transition-colors"
              >
                <span className="inline-flex items-center gap-1.5 truncate">
                  <AudioWaveform className="w-3.5 h-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
                  <span className="truncate">{t.voiceCommandsBtn}</span>
                </span>
              </button>
            </div>
          </div>

          {/* Conversation & Notes Panel */}
          <div className="md:col-span-8 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-zinc-200 dark:border-zinc-800">
              <div className="min-w-0">
                <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.lessonTitle}</p>
                <h1 className="text-lg font-bold text-zinc-950 dark:text-white truncate">
                  {activeTopic.title}
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-lg bg-zinc-100 dark:bg-zinc-800 p-1">
                  <button
                    type="button"
                    onClick={() => setSubTab('chat')}
                    className={`px-3 py-1 rounded-md text-xs font-medium whitespace-nowrap ${
                      subTab === 'chat'
                        ? 'bg-white dark:bg-zinc-950 text-zinc-950 dark:text-white'
                        : 'text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    {t.lessonChatTab}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubTab('notes')}
                    className={`px-3 py-1 rounded-md text-xs font-medium whitespace-nowrap ${
                      subTab === 'notes'
                        ? 'bg-white dark:bg-zinc-950 text-zinc-950 dark:text-white'
                        : 'text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    {t.savedNotesTab} ({activeNotes.length})
                  </button>
                  <button
                    type="button"
                    data-testid="tab-flashcards"
                    onClick={() => setSubTab('flashcards')}
                    className={`px-3 py-1 rounded-md text-xs font-medium whitespace-nowrap ${
                      subTab === 'flashcards'
                        ? 'bg-white dark:bg-zinc-950 text-blue-600 dark:text-blue-400 font-semibold'
                        : 'text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    {t.flashcardsTab} ({chapterFlashcardCount})
                  </button>
                </div>

                <button
                  type="button"
                  disabled={savingNotes}
                  onClick={() => void handleGenerateNotes()}
                  className="min-h-[34px] px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <FilePlus2 className="w-3.5 h-3.5" />
                  <span>{savingNotes ? '...' : t.generateNotesBtn}</span>
                </button>

                <button
                  type="button"
                  data-testid="export-pdf-btn"
                  disabled={exportingPdf}
                  onClick={() => void handleExportPdf()}
                  className="min-h-[34px] px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-60 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{exportingPdf ? t.exportingPdfBtn : t.exportPdfBtn}</span>
                </button>
              </div>
            </div>

            {micNotice && (
              <div className="p-3 rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 text-blue-800 dark:text-blue-200 text-xs flex items-start gap-2">
                <Volume2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{micNotice}</span>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="p-3 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 text-xs flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {subTab === 'chat' ? (
              <>
                <div className="min-h-[320px] max-h-[460px] overflow-y-auto space-y-3 pr-1">
                  {currentLesson.messages.length === 0 ? (
                    <div className="p-5 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3">
                      <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                        {activeTopic.summary}
                      </p>
                      {activeTopic.formulas?.length > 0 && (
                        <p className="text-xs font-mono text-zinc-600 dark:text-zinc-400">
                          {activeTopic.formulas.join(' · ')}
                        </p>
                      )}
                      <button
                        type="button"
                        disabled={thinking}
                        onClick={() => void sendTurn('Start this topic lesson step by step.', false)}
                        className="min-h-[38px] px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                      >
                        {t.resumeLesson}
                      </button>
                    </div>
                  ) : (
                    currentLesson.messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`p-3.5 rounded-xl text-sm leading-relaxed whitespace-pre-wrap ${
                          msg.role === 'student'
                            ? 'ml-8 bg-zinc-950 dark:bg-zinc-100 text-white dark:text-zinc-950'
                            : 'mr-8 bg-zinc-100 dark:bg-zinc-800/80 text-zinc-900 dark:text-zinc-100 space-y-2'
                        }`}
                      >
                        <div>{msg.text}</div>
                        {msg.role === 'tutor' && (
                          <div className="flex justify-end">
                            <button
                              type="button"
                              data-testid={`speak-msg-${msg.id}`}
                              onClick={() => void speakTutorMessage(msg.id, msg.text)}
                              className="px-2.5 py-1 rounded-md border border-zinc-300 dark:border-zinc-600 bg-white/80 dark:bg-zinc-900/80 hover:bg-white dark:hover:bg-zinc-900 text-[11px] font-medium text-zinc-700 dark:text-zinc-200 inline-flex items-center gap-1"
                            >
                              {speakingMessageId === msg.id ? (
                                <>
                                  <Square className="w-3 h-3" />
                                  <span>{t.stopAudioBtn}</span>
                                </>
                              ) : (
                                <>
                                  <Volume2 className="w-3 h-3" />
                                  <span>{t.listenTutorBtn}</span>
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                  {liveInputPreview && (
                    <div className="ml-8 p-3.5 rounded-xl text-sm leading-relaxed bg-zinc-900/80 dark:bg-zinc-200/90 text-white dark:text-zinc-950 border border-blue-500/30">
                      {liveInputPreview}
                    </div>
                  )}
                  {liveOutputPreview && (
                    <div className="mr-8 p-3.5 rounded-xl text-sm leading-relaxed bg-blue-50/80 dark:bg-blue-950/30 text-zinc-900 dark:text-zinc-100 border border-blue-200 dark:border-blue-800/60">
                      {liveOutputPreview}
                    </div>
                  )}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void sendTurn(inputText, false);
                  }}
                  className="flex items-end gap-2 pt-2 border-t border-zinc-200 dark:border-zinc-800"
                >
                  <label htmlFor="lesson-chat-input" className="sr-only">
                    {t.messagePlaceholder}
                  </label>
                  <textarea
                    id="lesson-chat-input"
                    rows={2}
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        void sendTurn(inputText, false);
                      }
                    }}
                    placeholder={t.messagePlaceholder}
                    className="flex-1 px-3.5 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm text-zinc-950 dark:text-white placeholder:text-zinc-400 resize-none focus:outline-2 focus:outline-blue-600"
                  />
                  <button
                    type="submit"
                    disabled={thinking || !inputText.trim()}
                    className="min-h-[44px] px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Send className="w-4 h-4" />
                    <span>{t.sendBtn}</span>
                  </button>
                </form>
              </>
            ) : subTab === 'flashcards' ? (
              <FlashcardDeckPanel
                book={book}
                chapter={activeChapter}
                notes={notes}
                language={language}
                onSpeakText={(id, text) => void speakTutorMessage(id, text)}
                onReturnToLesson={() => setSubTab('chat')}
                t={t}
              />
            ) : (
              <div className="space-y-4 max-h-[520px] overflow-y-auto pr-1">
                {activeNotes.length === 0 ? (
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 py-8 text-center">
                    {t.noNotesYet}
                  </p>
                ) : (
                  activeNotes.map((note) => (
                    <article
                      key={note.noteId}
                      className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-4 space-y-3 text-sm"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-semibold text-zinc-950 dark:text-white">
                          {note.topicTitle}
                        </h3>
                        <span className="text-xs font-mono tabular-nums text-zinc-500">
                          {note.masteryAtSave}%
                        </span>
                      </div>

                      {note.keyConcepts.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-zinc-500">{t.noteConcepts}</p>
                          <ul className="list-disc pl-5 text-zinc-800 dark:text-zinc-200 space-y-0.5">
                            {note.keyConcepts.map((c, idx) => (
                              <li key={idx}>{c}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {note.definitions.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-zinc-500">{t.noteDefinitions}</p>
                          <ul className="list-disc pl-5 text-zinc-800 dark:text-zinc-200 space-y-0.5">
                            {note.definitions.map((d, idx) => (
                              <li key={idx}>{d}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {note.formulas.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-zinc-500">{t.noteFormulas}</p>
                          <ul className="list-disc pl-5 font-mono text-xs text-zinc-800 dark:text-zinc-200 space-y-0.5">
                            {note.formulas.map((f, idx) => (
                              <li key={idx}>{f}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {note.examples.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-zinc-500">{t.noteExamples}</p>
                          <ul className="list-disc pl-5 text-zinc-800 dark:text-zinc-200 space-y-0.5">
                            {note.examples.map((ex, idx) => (
                              <li key={idx}>{ex}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {note.commonMistakes.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-zinc-500">{t.noteMistakes}</p>
                          <ul className="list-disc pl-5 text-zinc-800 dark:text-zinc-200 space-y-0.5">
                            {note.commonMistakes.map((m, idx) => (
                              <li key={idx}>{m}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {note.recap && (
                        <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800">
                          <p className="text-xs font-semibold text-zinc-500">{t.noteRecap}</p>
                          <p className="text-zinc-800 dark:text-zinc-200">{note.recap}</p>
                        </div>
                      )}
                    </article>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      <VoiceSettingsModal
        open={voiceSettingsOpen}
        onClose={() => {
          setVoiceSettingsOpen(false);
          if (previewingVoice) {
            stopTtsPlayback();
          }
        }}
        autoSpeak={autoSpeak}
        onToggleAutoSpeak={(next) => {
          setAutoSpeak(next);
          if (!next) stopTtsPlayback();
        }}
        selectedVoice={selectedVoice}
        onSelectVoice={(voice) => {
          setSelectedVoice(voice);
          stopTtsPlayback();
        }}
        previewingVoice={previewingVoice}
        onPreviewVoice={(voice, sampleText) => {
          void speakTutorMessage(`preview_${voice}`, sampleText, voice, true);
        }}
        language={language}
        t={t}
      />

      <VoiceCommandsModal
        open={voiceCommandsOpen}
        onClose={() => setVoiceCommandsOpen(false)}
        language={language}
        voiceActive={voiceActive}
        onExecuteCommand={(command: VoiceCommandItem, spokenPhrase: string) => {
          setVoiceCommandsOpen(false);
          if (command.action === 'interrupt') {
            voiceRef.current?.interrupt();
            return;
          }
          if (command.action === 'mute_toggle') {
            const next = !muted;
            setMuted(next);
            voiceRef.current?.setMuted(next);
            return;
          }
          if (command.action === 'stop_voice') {
            stopVoiceSession();
            return;
          }
          if (command.action === 'repeat') {
            if (voiceActive) {
              voiceRef.current?.sendPrompt(spokenPhrase);
            } else {
              setSubTab('chat');
              void sendTurn('', true);
            }
            return;
          }
          if (voiceActive) {
            voiceRef.current?.sendPrompt(spokenPhrase);
          } else {
            setSubTab('chat');
            void sendTurn(spokenPhrase);
          }
        }}
        t={t}
      />
    </div>
  );
};
