import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type { SharedBookProgressRecord, UserBookSummary } from '../lib/peerComparison';
import type {
  AppLanguage,
  AvatarExpression,
  EducationLevel,
  LessonMessage,
  LessonNote,
  LessonSession,
  MasteryPillars,
  PersonaState,
  TutorVoiceName,
} from '../types';

export function buildLessonId(uid: string, bookId: string, topicId: string): string {
  const safe = `${uid}_${bookId}_${topicId}`.replace(/[^a-zA-Z0-9_-]/g, '_');
  return safe.slice(0, 150);
}

export function subscribeLesson(
  uid: string,
  bookId: string,
  topicId: string,
  onData: (lesson: LessonSession | null) => void
): Unsubscribe {
  const lessonId = buildLessonId(uid, bookId, topicId);
  return onSnapshot(
    doc(db, 'lessons', lessonId),
    (snap) => {
      onData(snap.exists() ? (snap.data() as LessonSession) : null);
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, `lessons/${lessonId}`);
    }
  );
}

export function subscribeBookLessons(
  uid: string,
  bookId: string,
  onData: (masteryByTopic: Record<string, number>) => void
): Unsubscribe {
  const q = query(
    collection(db, 'lessons'),
    where('ownerId', '==', uid),
    where('bookId', '==', bookId)
  );
  return onSnapshot(
    q,
    (snap) => {
      const map: Record<string, number> = {};
      for (const d of snap.docs) {
        const data = d.data() as LessonSession;
        if (data.topicId) {
          map[data.topicId] = data.masteryScore ?? 0;
        }
      }
      onData(map);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'lessons');
    }
  );
}

export function subscribeUserLessons(
  uid: string,
  onData: (lessons: LessonSession[]) => void
): Unsubscribe {
  const q = query(collection(db, 'lessons'), where('ownerId', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.data() as LessonSession));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'lessons');
    }
  );
}

export async function saveLessonSession(
  session: LessonSession,
  isNew: boolean
): Promise<void> {
  const path = `lessons/${session.lessonId}`;
  try {
    const payload: LessonSession = {
      ...session,
      messages: session.messages.slice(-60),
      weakSkills: session.weakSkills.slice(0, 15),
      createdAt: isNew ? serverTimestamp() : session.createdAt || serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'lessons', session.lessonId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeTopicNotes(
  uid: string,
  bookId: string,
  onData: (notes: LessonNote[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'notes'),
    where('ownerId', '==', uid),
    where('bookId', '==', bookId)
  );
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.data() as LessonNote));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'notes');
    }
  );
}

export async function saveLessonNote(note: LessonNote): Promise<void> {
  const path = `notes/${note.noteId}`;
  try {
    await setDoc(doc(db, 'notes', note.noteId), {
      ...note,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function syncSharedBookProgress(
  uid: string,
  summaries: UserBookSummary[]
): Promise<void> {
  if (!uid || summaries.length === 0) return;
  for (const summary of summaries.slice(0, 20)) {
    const cleanCatalogKey = summary.catalogKey.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
    if (!cleanCatalogKey) continue;
    const entryId = `${uid}_${cleanCatalogKey}`.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 160);
    const path = `sharedBookProgress/${entryId}`;
    const topicsStudied = Math.max(0, Math.min(500, Math.round(summary.topicsStudied)));
    const topicsMastered = Math.max(
      0,
      Math.min(topicsStudied, Math.round(summary.topicsMastered))
    );
    try {
      await setDoc(doc(db, 'sharedBookProgress', entryId), {
        entryId,
        ownerId: uid,
        catalogKey: cleanCatalogKey,
        bookTitle: summary.bookTitle.slice(0, 240) || 'Textbook',
        avgMastery: Math.max(0, Math.min(100, Math.round(summary.userAvgMastery))),
        topicsStudied,
        topicsMastered,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }
}

export async function fetchPeerBookProgress(
  catalogKeys: string[]
): Promise<SharedBookProgressRecord[]> {
  const uniqueKeys = Array.from(
    new Set(
      catalogKeys
        .map((k) => k.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128))
        .filter(Boolean)
    )
  );
  if (uniqueKeys.length === 0) return [];

  const results: SharedBookProgressRecord[] = [];
  for (let i = 0; i < uniqueKeys.length; i += 10) {
    const batch = uniqueKeys.slice(i, i + 10);
    try {
      const q = query(
        collection(db, 'sharedBookProgress'),
        where('catalogKey', 'in', batch)
      );
      const snap = await getDocs(q);
      for (const d of snap.docs) {
        results.push(d.data() as SharedBookProgressRecord);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'sharedBookProgress');
    }
  }
  return results;
}

export interface TutorTurnResponse {
  tutorReply: string;
  pillars: MasteryPillars;
  masteryScore: number;
  unlockedNext: boolean;
  weakSkills: string[];
  mistakeCount: number;
  avoidanceCount: number;
  personaState: PersonaState;
  avatarExpression: AvatarExpression;
  bypassBlocked: boolean;
}

export async function requestTutorTurn(params: {
  bookTitle: string;
  topicTitle: string;
  topicExcerpt: string;
  keyTerms: string[];
  formulas: string[];
  examples: string[];
  inferredLevel: EducationLevel;
  language: AppLanguage;
  studentMessage: string;
  history: LessonMessage[];
  pillars: MasteryPillars;
  mistakeCount: number;
  avoidanceCount: number;
  requestRepeat?: boolean;
  passingMasteryPercent?: number;
}): Promise<TutorTurnResponse> {
  const res = await fetch('/api/tutor/respond', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Tutor request failed (${res.status}).`);
  }
  return res.json();
}

export async function requestNotesGeneration(params: {
  bookTitle: string;
  topicTitle: string;
  topicExcerpt: string;
  language: AppLanguage;
  history: LessonMessage[];
  weakSkills: string[];
}): Promise<{
  keyConcepts: string[];
  definitions: string[];
  formulas: string[];
  examples: string[];
  commonMistakes: string[];
  recap: string;
}> {
  const res = await fetch('/api/tutor/notes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Notes generation failed (${res.status}).`);
  }
  return res.json();
}

export async function requestChapterFlashcards(params: {
  bookTitle: string;
  chapterTitle: string;
  topics: Array<{
    title: string;
    summary: string;
    excerpt: string;
    keyTerms: string[];
    formulas: string[];
  }>;
  language: AppLanguage;
}): Promise<{
  cards: Array<{
    term: string;
    definition: string;
    example?: string;
    topicTitle: string;
    kind: 'term' | 'formula' | 'concept';
  }>;
}> {
  const res = await fetch('/api/tutor/flashcards', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Flashcard extraction failed (${res.status}).`);
  }
  return res.json();
}

export async function requestTutorSpeech(params: {
  text: string;
  language: AppLanguage;
  voiceName?: TutorVoiceName;
}): Promise<{ audioBase64: string; mimeType: string }> {
  const res = await fetch('/api/tutor/speak', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Tutor speech failed (${res.status}).`);
  }
  return res.json();
}

export interface LiveVoiceCallbacks {
  onStatus: (status: 'connecting' | 'listening' | 'speaking' | 'stopped' | 'error') => void;
  onInputTranscript: (text: string) => void;
  onOutputTranscript: (text: string) => void;
  onAudioAmplitude: (level: number) => void;
  onMicUnavailable?: () => void;
  onError: (message: string) => void;
}

function downsampleTo16kHz(samples: Float32Array, sourceRate: number): Float32Array {
  if (sourceRate === 16000 || sourceRate <= 0) return samples;
  const ratio = sourceRate / 16000;
  const targetLen = Math.max(1, Math.round(samples.length / ratio));
  const result = new Float32Array(targetLen);
  for (let i = 0; i < targetLen; i += 1) {
    const srcIdx = i * ratio;
    const low = Math.floor(srcIdx);
    const high = Math.min(samples.length - 1, low + 1);
    const frac = srcIdx - low;
    result[i] = samples[low] * (1 - frac) + samples[high] * frac;
  }
  return result;
}

function pcmFloatToBase64(float32: Float32Array): string {
  const int16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i += 1) {
    const clamped = Math.max(-1, Math.min(1, float32[i]));
    int16[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
  }
  const bytes = new Uint8Array(int16.buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function parseSampleRateFromMime(mimeType?: string): number {
  const match = mimeType?.match(/rate=(\d+)/i);
  const parsed = match ? Number(match[1]) : 24000;
  return Number.isFinite(parsed) && parsed >= 8000 ? parsed : 24000;
}

function base64ToFloat32Pcm(base64: string): Float32Array<ArrayBuffer> {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(new ArrayBuffer(len));
  for (let i = 0; i < len; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  // Strip 44-byte RIFF/WAV header if ever returned inside stream
  const hasRiffHeader =
    bytes.length > 44 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46;
  const pcmBytes = hasRiffHeader ? bytes.slice(44) : bytes;
  const evenByteLen = pcmBytes.byteLength - (pcmBytes.byteLength % 2);
  const int16 = new Int16Array(pcmBytes.buffer, pcmBytes.byteOffset, evenByteLen / 2);
  const float32 = new Float32Array(new ArrayBuffer(int16.length * 4));
  for (let i = 0; i < int16.length; i += 1) {
    float32[i] = int16[i] / 0x8000;
  }
  return float32;
}

export class LiveVoiceClient {
  private ws: WebSocket | null = null;
  private inputCtx: AudioContext | null = null;
  private outputCtx: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private mediaSource: MediaStreamAudioSourceNode | null = null;
  private processor: ScriptProcessorNode | null = null;
  private nextStartTime = 0;
  private activeSources: AudioBufferSourceNode[] = [];
  private muted = false;
  private stopped = false;
  private callbacks: LiveVoiceCallbacks;

  constructor(callbacks: LiveVoiceCallbacks) {
    this.callbacks = callbacks;
  }

  async start(config: {
    bookTitle: string;
    topicTitle: string;
    topicExcerpt: string;
    inferredLevel: EducationLevel;
    language: AppLanguage;
    personaState: PersonaState;
    voiceName?: TutorVoiceName;
    passingMasteryPercent?: number;
    initialPrompt?: string;
  }): Promise<void> {
    this.stopped = false;
    this.callbacks.onStatus('connecting');

    // Create and resume AudioContexts synchronously during the user click gesture
    this.outputCtx = new AudioContext({ sampleRate: 24000 });
    void this.outputCtx.resume().catch(() => {});
    this.nextStartTime = this.outputCtx.currentTime;

    try {
      if (navigator.mediaDevices?.getUserMedia) {
        this.mediaStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });
        this.inputCtx = new AudioContext();
        void this.inputCtx.resume().catch(() => {});
      } else {
        this.callbacks.onMicUnavailable?.();
      }
    } catch {
      this.mediaStream = null;
      this.callbacks.onMicUnavailable?.();
    }

    if (this.stopped) return;

    const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
    this.ws = new WebSocket(`${protocol}//${location.host}/api/live`);

    this.ws.onopen = () => {
      if (this.stopped) return;
      this.ws?.send(
        JSON.stringify({
          type: 'start',
          ...config,
        })
      );
    };

    this.ws.onmessage = (event) => {
      if (this.stopped) return;
      const msg = JSON.parse(event.data);
      if (msg.type === 'ready') {
        this.callbacks.onStatus('listening');
        if (this.mediaStream) {
          this.startMicCapture();
        }
      } else if (msg.type === 'audio' && msg.data) {
        this.callbacks.onStatus('speaking');
        this.enqueueAudio(msg.data, msg.mimeType);
      } else if (msg.type === 'input_transcript' && msg.text) {
        this.callbacks.onInputTranscript(msg.text);
      } else if (msg.type === 'output_transcript' && msg.text) {
        this.callbacks.onOutputTranscript(msg.text);
      } else if (msg.type === 'interrupted') {
        this.stopPlayback();
        this.callbacks.onStatus('listening');
      } else if (msg.type === 'turn_complete') {
        if (this.activeSources.length === 0) {
          this.callbacks.onAudioAmplitude(0);
          this.callbacks.onStatus('listening');
        }
      } else if (msg.type === 'closed') {
        if (!this.stopped && this.activeSources.length === 0) {
          this.callbacks.onStatus('stopped');
        }
      } else if (msg.type === 'error') {
        this.callbacks.onError(msg.error || 'Live voice connection error.');
        this.callbacks.onStatus('error');
      }
    };

    this.ws.onerror = () => {
      if (this.stopped) return;
      this.callbacks.onError('Voice WebSocket connection failed.');
      this.callbacks.onStatus('error');
    };

    this.ws.onclose = () => {
      this.callbacks.onAudioAmplitude(0);
    };
  }

  private startMicCapture() {
    if (!this.inputCtx || !this.mediaStream) return;
    if (this.inputCtx.state === 'suspended') {
      void this.inputCtx.resume().catch(() => {});
    }
    this.mediaSource = this.inputCtx.createMediaStreamSource(this.mediaStream);
    this.processor = this.inputCtx.createScriptProcessor(4096, 1, 1);
    const silentGain = this.inputCtx.createGain();
    silentGain.gain.value = 0;

    this.mediaSource.connect(this.processor);
    this.processor.connect(silentGain);
    silentGain.connect(this.inputCtx.destination);

    const sourceRate = this.inputCtx.sampleRate || 16000;
    this.processor.onaudioprocess = (e) => {
      if (this.stopped || this.muted || !this.ws || this.ws.readyState !== WebSocket.OPEN) {
        return;
      }
      const rawSamples = e.inputBuffer.getChannelData(0);
      const resampled = downsampleTo16kHz(rawSamples, sourceRate);
      this.ws.send(
        JSON.stringify({
          type: 'audio',
          data: pcmFloatToBase64(resampled),
        })
      );
    };
  }

  private enqueueAudio(base64: string, mimeType?: string) {
    if (!this.outputCtx) return;
    if (this.outputCtx.state === 'suspended') {
      void this.outputCtx.resume().catch(() => {});
    }
    const samples = base64ToFloat32Pcm(base64);
    if (samples.length === 0) return;

    let sumSq = 0;
    for (let i = 0; i < samples.length; i += 1) {
      sumSq += samples[i] * samples[i];
    }
    const rms = Math.min(1, Math.sqrt(sumSq / samples.length) * 4);
    this.callbacks.onAudioAmplitude(rms);

    const sampleRate = parseSampleRateFromMime(mimeType);
    const buffer = this.outputCtx.createBuffer(1, samples.length, sampleRate);
    buffer.copyToChannel(samples, 0);

    const source = this.outputCtx.createBufferSource();
    source.buffer = buffer;
    source.connect(this.outputCtx.destination);

    const now = this.outputCtx.currentTime;
    if (this.nextStartTime < now) {
      this.nextStartTime = now;
    }
    source.start(this.nextStartTime);
    this.nextStartTime += buffer.duration;
    this.activeSources.push(source);
    source.onended = () => {
      this.activeSources = this.activeSources.filter((s) => s !== source);
      if (this.activeSources.length === 0) {
        this.callbacks.onAudioAmplitude(0);
        if (!this.stopped) {
          this.callbacks.onStatus('listening');
        }
      }
    };
  }

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  interrupt() {
    this.stopPlayback();
    this.callbacks.onAudioAmplitude(0);
    this.callbacks.onStatus('listening');
  }

  sendPrompt(text: string) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'text', text }));
    }
  }

  private stopPlayback() {
    for (const s of this.activeSources) {
      try {
        s.stop();
      } catch {
        // ignore already stopped sources
      }
    }
    this.activeSources = [];
    if (this.outputCtx) {
      this.nextStartTime = this.outputCtx.currentTime;
    }
  }

  stop() {
    this.stopped = true;
    this.stopPlayback();
    try {
      this.processor?.disconnect();
      this.mediaSource?.disconnect();
      this.mediaStream?.getTracks().forEach((t) => t.stop());
      void this.inputCtx?.close();
      void this.outputCtx?.close();
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: 'stop' }));
      }
      this.ws?.close();
    } catch {
      // ignore teardown errors
    }
    this.processor = null;
    this.mediaSource = null;
    this.mediaStream = null;
    this.inputCtx = null;
    this.outputCtx = null;
    this.ws = null;
    this.callbacks.onAudioAmplitude(0);
    this.callbacks.onStatus('stopped');
  }
}
