import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import { isIP } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer, WebSocket } from 'ws';
import { GoogleGenAI, LiveServerMessage, Modality, Type } from '@google/genai';
import {
  canUnlockNextTopic,
  clampPassingThreshold,
  computeWeightedMastery,
  detectTopicBypassAttempt,
  getExpressionForPersona,
  mergeMasteryEvaluation,
  selectTutorPersonaState,
} from './src/lib/mastery.ts';
import { getLanguageDisplayName } from './src/lib/i18n.ts';
import { sanitizeVoiceName } from './src/lib/voiceSettings.ts';
import type { AppLanguage, EducationLevel, MasteryPillars, PersonaState } from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MAX_UPLOAD_BYTES = 1024 * 1024 * 1024; // 1 GB
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
]);

function isSafePublicHttpUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    const host = parsed.hostname.toLowerCase();
    if (
      !host ||
      host === 'localhost' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      host === '0.0.0.0'
    ) {
      return null;
    }
    const ipType = isIP(host);
    if (ipType === 4) {
      const parts = host.split('.').map(Number);
      if (
        parts[0] === 0 ||
        parts[0] === 10 ||
        parts[0] === 127 ||
        (parts[0] === 169 && parts[1] === 254) ||
        (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) ||
        (parts[0] === 192 && parts[1] === 168)
      ) {
        return null;
      }
    } else if (ipType === 6) {
      const norm = host.replace(/^\[|\]$/g, '').toLowerCase();
      if (norm === '::1' || norm.startsWith('fc') || norm.startsWith('fd') || norm.startsWith('fe80')) {
        return null;
      }
    }
    return parsed;
  } catch {
    return null;
  }
}

function stripHtmlToPlainText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<\/(p|div|h1|h2|h3|h4|li|tr|br)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function buildFallbackChaptersFromText(title: string, text: string) {
  const clean = text.trim();
  const chunkSize = Math.max(1200, Math.min(3500, Math.ceil(clean.length / 4)));
  const topics = [];
  for (let i = 0; i < 4 && i * chunkSize < clean.length; i += 1) {
    const excerpt = clean.slice(i * chunkSize, (i + 1) * chunkSize).trim();
    if (!excerpt) continue;
    topics.push({
      topicId: `web_topic_${i + 1}`,
      title: `${i + 1}. ${title.slice(0, 60)} — Section ${i + 1}`,
      summary: excerpt.slice(0, 200).replace(/\s+/g, ' '),
      excerpt: excerpt.slice(0, 4000),
      keyTerms: [],
      formulas: [],
      examples: [],
      pageRange: `${i * 10 + 1}–${(i + 1) * 10}`,
    });
  }
  return [
    {
      chapterId: 'web_ch_1',
      title: `1. ${title.slice(0, 80)}`,
      topics,
    },
  ];
}

async function streamRequestToTempFile(
  req: express.Request,
  maxBytes: number
): Promise<{ tmpPath: string; size: number }> {
  const tmpPath = path.join(os.tmpdir(), `ustoz_upload_${Date.now()}_${crypto.randomUUID()}.bin`);
  return new Promise((resolve, reject) => {
    let size = 0;
    let settled = false;
    const out = fs.createWriteStream(tmpPath);

    const fail = (err: Error) => {
      if (settled) return;
      settled = true;
      out.destroy();
      req.unpipe(out);
      fs.promises.unlink(tmpPath).catch(() => {});
      reject(err);
    };

    req.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > maxBytes) {
        const limitErr = new Error('LIMIT_EXCEEDED');
        fail(limitErr);
      }
    });
    req.on('error', (err) => fail(err));
    out.on('error', (err) => fail(err));
    out.on('finish', () => {
      if (!settled) {
        settled = true;
        resolve({ tmpPath, size });
      }
    });

    req.pipe(out);
  });
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getGeminiAudioClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function isTransientError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error ?? '');
  return (
    msg.includes('503') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('high demand') ||
    msg.includes('404') ||
    msg.includes('NOT_FOUND')
  );
}

function parseGeminiJson<T>(rawText: string, fallback: T): T {
  const trimmed = (rawText || '')
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  if (!trimmed) return fallback;
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    return fallback;
  }
}

async function waitForUploadedFileActive(
  ai: GoogleGenAI,
  name: string | undefined | null
): Promise<void> {
  if (!name) return;
  for (let i = 0; i < 25; i += 1) {
    const info = await ai.files.get({ name }).catch(() => null);
    if (!info || info.state === 'ACTIVE') return;
    if (info.state === 'FAILED') {
      throw new Error('Uploaded file processing failed in Gemini File API.');
    }
    await new Promise((r) => setTimeout(r, 1200));
  }
}

function normalizeBookUploadMime(rawMime: string, fileName: string): string {
  const clean = rawMime.toLowerCase().split(';')[0].trim();
  if (clean === 'image/jpg') return 'image/jpeg';
  if (ALLOWED_MIME_TYPES.has(clean)) return clean;
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.pdf')) return 'application/pdf';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.webp')) return 'image/webp';
  return clean || 'application/pdf';
}

function formatGeminiError(error: unknown, fallback: string): { status: number; message: string } {
  const raw = error instanceof Error ? error.message : fallback;
  if (raw.includes('GEMINI_API_KEY')) {
    return { status: 503, message: raw };
  }
  try {
    const parsed = JSON.parse(raw);
    const innerMsg = parsed?.error?.message;
    const code = Number(parsed?.error?.code);
    if (typeof innerMsg === 'string' && innerMsg.trim()) {
      return {
        status: code === 503 || code === 429 ? 503 : 500,
        message: innerMsg,
      };
    }
  } catch {
    // raw is already plain text
  }
  return {
    status: isTransientError(error) ? 503 : 500,
    message: raw || fallback,
  };
}

async function generateWithResilience(
  ai: GoogleGenAI,
  buildRequest: (model: string) => Parameters<GoogleGenAI['models']['generateContent']>[0]
) {
  const models = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
  let lastError: unknown = null;
  for (let i = 0; i < models.length; i += 1) {
    try {
      return await ai.models.generateContent(buildRequest(models[i]));
    } catch (err) {
      lastError = err;
      if (!isTransientError(err) || i === models.length - 1) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 250));
    }
  }
  throw lastError;
}

function buildPersonaDirective(persona: PersonaState): string {
  switch (persona) {
    case 'firm_concise':
      return 'TONE: Firm, disciplined, strict academic standards, and concise. Address avoidance or careless guessing directly without insults, humiliation, or emotional manipulation. Demand a clear, step-by-step attempt from the student.';
    case 'focused_diagnostic':
      return 'TONE: Focused, analytical, and diagnostic. Pinpoint the exact conceptual error or formula misuse in the student response, explain the weak point from a fresh angle, and test with a targeted question.';
    case 'early_patient':
    default:
      return 'TONE: Professional, warm, patient, and encouraging for school/lyceum/university learners. Guide step by step using the textbook terminology and examples.';
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '32mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      aiConfigured: Boolean(process.env.GEMINI_API_KEY),
      fcmConfigured: Boolean(process.env.FCM_OAUTH_TOKEN),
      liveModel: 'gemini-3.8-live',
      textModel: 'gemini-4-hydrogen',
    });
  });

  app.get('/api/messaging-sw-config.js', (_req, res) => {
    try {
      const configPath = path.join(__dirname, 'firebase-applet-config.json');
      const raw = fs.readFileSync(configPath, 'utf8');
      const cfg = JSON.parse(raw) as Record<string, unknown>;
      const publicConfig = {
        apiKey: String(cfg.apiKey || ''),
        authDomain: String(cfg.authDomain || ''),
        projectId: String(cfg.projectId || ''),
        storageBucket: String(cfg.storageBucket || ''),
        messagingSenderId: String(cfg.messagingSenderId || ''),
        appId: String(cfg.appId || ''),
      };
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      return res.send(`self.__FIREBASE_WEB_CONFIG__ = ${JSON.stringify(publicConfig)};\n`);
    } catch {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      return res.send('self.__FIREBASE_WEB_CONFIG__ = null;\n');
    }
  });

  app.post('/api/notifications/send-fcm', async (req, res) => {
    try {
      const { fcmToken = '', title = '', body = '', bookId = '', topicId = '' } = req.body ?? {};
      const cleanToken = String(fcmToken).trim().slice(0, 512);
      const cleanTitle = String(title).trim().slice(0, 160);
      const cleanBody = String(body).trim().slice(0, 400);
      const cleanBookId = String(bookId).trim().slice(0, 128);
      const cleanTopicId = String(topicId).trim().slice(0, 128);

      if (!cleanTitle || !cleanBody) {
        return res.status(400).json({ error: 'Notification title and body are required.' });
      }

      const payload = {
        title: cleanTitle,
        body: cleanBody,
        bookId: cleanBookId,
        topicId: cleanTopicId,
      };

      const oauthToken = String(process.env.FCM_OAUTH_TOKEN || '').trim();
      if (!oauthToken || !cleanToken) {
        return res.json({
          delivered: false,
          reason: !cleanToken ? 'fcm_token_missing' : 'fcm_credentials_missing',
          payload,
        });
      }

      const configPath = path.join(__dirname, 'firebase-applet-config.json');
      const cfg = JSON.parse(fs.readFileSync(configPath, 'utf8')) as { projectId?: string };
      const projectId = String(cfg.projectId || '').trim();
      if (!projectId) {
        return res.status(500).json({ error: 'Firebase projectId is missing.' });
      }

      const fcmRes = await fetch(
        `https://fcm.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/messages:send`,
        {
          method: 'POST',
          signal: AbortSignal.timeout(10000),
          headers: {
            Authorization: `Bearer ${oauthToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: {
              token: cleanToken,
              notification: {
                title: cleanTitle,
                body: cleanBody,
              },
              data: {
                title: cleanTitle,
                body: cleanBody,
                bookId: cleanBookId,
                topicId: cleanTopicId,
              },
              webpush: {
                fcm_options: {
                  link: cleanBookId && cleanTopicId
                    ? `/?bookId=${encodeURIComponent(cleanBookId)}&topicId=${encodeURIComponent(cleanTopicId)}`
                    : '/',
                },
              },
            },
          }),
        }
      );

      if (!fcmRes.ok) {
        const errText = await fcmRes.text().catch(() => '');
        return res.status(502).json({
          delivered: false,
          reason: 'fcm_upstream_error',
          status: fcmRes.status,
          error: errText.slice(0, 300) || `FCM HTTP ${fcmRes.status}`,
          payload,
        });
      }

      const data = (await fcmRes.json().catch(() => ({}))) as { name?: string };
      return res.json({
        delivered: true,
        provider: 'fcm_v1',
        messageId: data.name || null,
        payload,
      });
    } catch (error) {
      console.error('FCM dispatch error:', error);
      return res.status(500).json({ error: 'Failed to dispatch FCM study reminder.' });
    }
  });

  app.post('/api/books/extract', async (req, res) => {
    let tmpPathToCleanup: string | null = null;
    try {
      const contentTypeHeader = String(req.header('content-type') || '')
        .split(';')[0]
        .trim()
        .toLowerCase();
      const isJsonBody = contentTypeHeader === 'application/json';

      const rawFileNameHeader = String(req.header('x-file-name') || 'textbook.pdf');
      let decodedHeaderName = rawFileNameHeader;
      try {
        decodedHeaderName = decodeURIComponent(rawFileNameHeader);
      } catch {
        decodedHeaderName = rawFileNameHeader;
      }

      const fileName = isJsonBody ? String(req.body?.fileName || '') : decodedHeaderName;
      const rawMime = isJsonBody
        ? String(req.body?.mimeType || '').toLowerCase()
        : contentTypeHeader || 'application/pdf';
      const mimeType = normalizeBookUploadMime(rawMime, fileName);
      const targetLanguage = isJsonBody
        ? String(req.body?.targetLanguage || 'uz-latn')
        : String(req.header('x-target-language') || 'uz-latn');

      if (!fileName.trim()) {
        return res.status(400).json({ error: 'fileName is required.' });
      }
      if (!ALLOWED_MIME_TYPES.has(mimeType)) {
        return res.status(400).json({
          error: 'Unsupported file type. Upload a PDF or page image (PNG/JPG/WEBP).',
        });
      }

      const contentLength = Number(req.header('content-length') || 0);
      if (contentLength > MAX_UPLOAD_BYTES) {
        return res.status(413).json({ error: 'File exceeds the 1 GB upload limit.' });
      }

      const normalizedMime = mimeType === 'image/jpg' ? 'image/jpeg' : mimeType;
      let fileBuffer: Buffer | null = null;
      let streamedSize = 0;

      if (isJsonBody) {
        fileBuffer = Buffer.from(String(req.body?.base64Data || ''), 'base64');
        streamedSize = fileBuffer.length;
      } else {
        try {
          const streamed = await streamRequestToTempFile(req, MAX_UPLOAD_BYTES);
          tmpPathToCleanup = streamed.tmpPath;
          streamedSize = streamed.size;
        } catch (err) {
          if (err instanceof Error && err.message === 'LIMIT_EXCEEDED') {
            return res.status(413).json({ error: 'File exceeds the 1 GB upload limit.' });
          }
          throw err;
        }
      }

      if (streamedSize < 16) {
        return res.status(400).json({ error: 'File content is empty or invalid.' });
      }
      if (streamedSize > MAX_UPLOAD_BYTES) {
        return res.status(413).json({ error: 'File exceeds the 1 GB upload limit.' });
      }

      const ai = getGeminiClient();
      const langName = getLanguageDisplayName(targetLanguage as AppLanguage);

      const prompt = [
        'You are an expert textbook OCR and academic curriculum parser for Ustoz AI.',
        'Read the attached textbook PDF or page image carefully (perform OCR if scanned or photographed).',
        'Extract:',
        '1. title, author (or "Unknown" if absent), original language of the book, and estimated pageCount.',
        '2. inferredLevel: classify strictly as "school", "lyceum", or "university" based on terminology, notation, formulas, proofs, and depth.',
        '3. extractedText: clean faithful text from the document (up to 35,000 characters, preserving definitions and formulas). If pages are unreadable, state that clearly instead of fabricating.',
        `4. summary: concise 2-3 sentence overview in ${langName}.`,
        `5. chapters: structured chapter/topic tree preserving exact textbook terms, definitions, formulas, and examples, formatted for teaching in ${langName}. Provide 1 to 5 chapters, each with 1 to 5 topics and focused source excerpts.`,
      ].join('\n');

      let filePart:
        | { inlineData: { mimeType: string; data: string } }
        | { fileData: { fileUri: string; mimeType: string } };
      let uploadedFileName: string | null = null;

      if (streamedSize > 8 * 1024 * 1024) {
        const uploadSource = tmpPathToCleanup
          ? tmpPathToCleanup
          : new Blob([new Uint8Array(fileBuffer!)], { type: normalizedMime });
        const uploaded = await ai.files.upload({
          file: uploadSource,
          config: { mimeType: normalizedMime, displayName: fileName.slice(0, 120) },
        });
        uploadedFileName = uploaded.name ?? null;
        if (uploaded.state === 'PROCESSING') {
          await waitForUploadedFileActive(ai, uploadedFileName);
        }
        filePart = {
          fileData: {
            fileUri: uploaded.uri!,
            mimeType: uploaded.mimeType || normalizedMime,
          },
        };
      } else {
        const smallBuffer =
          fileBuffer ?? (await fs.promises.readFile(tmpPathToCleanup!));
        filePart = {
          inlineData: {
            mimeType: normalizedMime,
            data: smallBuffer.toString('base64'),
          },
        };
      }

      try {
        const response = await generateWithResilience(ai, (model) => ({
            model,
            contents: {
              parts: [filePart, { text: prompt }],
            },
            config: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                required: [
                  'title',
                  'author',
                  'language',
                  'inferredLevel',
                  'extractedText',
                  'summary',
                  'pageCount',
                  'chapters',
                ],
                properties: {
                  title: { type: Type.STRING },
                  author: { type: Type.STRING },
                  language: { type: Type.STRING },
                  inferredLevel: { type: Type.STRING },
                  extractedText: { type: Type.STRING },
                  summary: { type: Type.STRING },
                  pageCount: { type: Type.INTEGER },
                  chapters: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      required: ['chapterId', 'title', 'topics'],
                      properties: {
                        chapterId: { type: Type.STRING },
                        title: { type: Type.STRING },
                        topics: {
                          type: Type.ARRAY,
                          items: {
                            type: Type.OBJECT,
                            required: [
                              'topicId',
                              'title',
                              'summary',
                              'excerpt',
                              'keyTerms',
                              'formulas',
                              'examples',
                            ],
                            properties: {
                              topicId: { type: Type.STRING },
                              title: { type: Type.STRING },
                              summary: { type: Type.STRING },
                              excerpt: { type: Type.STRING },
                              keyTerms: { type: Type.ARRAY, items: { type: Type.STRING } },
                              formulas: { type: Type.ARRAY, items: { type: Type.STRING } },
                              examples: { type: Type.ARRAY, items: { type: Type.STRING } },
                              pageRange: { type: Type.STRING },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          }));

          const raw = (response.text ?? '').trim();
          if (!raw) {
            return res.status(502).json({ error: 'Gemini returned an empty extraction result.' });
          }
          const parsed = parseGeminiJson<Record<string, any>>(raw, {});
          const validLevels: EducationLevel[] = ['school', 'lyceum', 'university'];
          const inferredLevel: EducationLevel = validLevels.includes(parsed.inferredLevel)
            ? parsed.inferredLevel
            : 'lyceum';
          const extractedText = String(parsed.extractedText || '').slice(0, 250000);
          const cleanTitle = String(parsed.title || fileName.replace(/\.[^.]+$/, '') || 'Uploaded Textbook').slice(0, 240);
          const chapters =
            Array.isArray(parsed.chapters) && parsed.chapters.length > 0
              ? parsed.chapters.slice(0, 20)
              : buildFallbackChaptersFromText(cleanTitle, extractedText || cleanTitle);

          return res.json({
            title: cleanTitle,
            author: String(parsed.author || 'Unknown').slice(0, 160),
            language: String(parsed.language || 'Unknown').slice(0, 32),
            inferredLevel,
            extractedText,
            summary: String(parsed.summary || extractedText.slice(0, 300)).slice(0, 4000),
            pageCount: Math.max(1, Math.round(Number(parsed.pageCount) || 1)),
            chapters,
          });
        } finally {
          if (uploadedFileName) {
            void ai.files.delete({ name: uploadedFileName }).catch(() => {});
          }
        }
      } catch (error) {
        console.error('Book extraction error:', error);
        const formatted = formatGeminiError(error, 'Book extraction failed.');
        return res.status(formatted.status).json({ error: formatted.message });
      } finally {
        if (tmpPathToCleanup) {
          void fs.promises.unlink(tmpPathToCleanup).catch(() => {});
        }
      }
    });

  app.get('/api/books/online-search', async (req, res) => {
    try {
      const q = String(req.query.q || '').trim();
      if (!q) {
        return res.status(400).json({ error: 'Search query q is required.' });
      }

      const [gutendexSettled, openLibSettled] = await Promise.allSettled([
        fetch(`https://gutendex.com/books/?search=${encodeURIComponent(q)}`, {
          signal: AbortSignal.timeout(9000),
          headers: { Accept: 'application/json' },
        }).then((r) => (r.ok ? r.json() : null)),
        fetch(
          `https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&limit=10&fields=key,title,author_name,language,subject,ia,public_scan_b,has_fulltext`,
          {
            signal: AbortSignal.timeout(9000),
            headers: { Accept: 'application/json' },
          }
        ).then((r) => (r.ok ? r.json() : null)),
      ]);

      interface OnlineResultItem {
        id: string;
        source: 'gutendex' | 'openlibrary';
        title: string;
        author: string;
        language: string;
        subjects: string[];
        downloadUrl: string;
        fileFormat: 'txt' | 'pdf' | 'html';
        infoUrl: string;
      }

      const items: OnlineResultItem[] = [];

      if (gutendexSettled.status === 'fulfilled' && Array.isArray(gutendexSettled.value?.results)) {
        for (const book of gutendexSettled.value.results.slice(0, 8)) {
          const formats = (book.formats || {}) as Record<string, string>;
          const txtUrl =
            formats['text/plain; charset=utf-8'] ||
            formats['text/plain; charset=us-ascii'] ||
            formats['text/plain'] ||
            '';
          const htmlUrl =
            formats['text/html; charset=utf-8'] ||
            formats['text/html'] ||
            '';
          const chosenUrl = txtUrl || htmlUrl;
          if (!chosenUrl || !isSafePublicHttpUrl(chosenUrl)) continue;
          const authors = Array.isArray(book.authors)
            ? book.authors.map((a: { name?: string }) => a.name).filter(Boolean).join(', ')
            : '';
          items.push({
            id: `gutenberg_${book.id}`,
            source: 'gutendex',
            title: String(book.title || 'Untitled').slice(0, 220),
            author: authors || 'Unknown',
            language: Array.isArray(book.languages) && book.languages[0] ? String(book.languages[0]) : 'en',
            subjects: Array.isArray(book.subjects) ? book.subjects.slice(0, 3).map(String) : [],
            downloadUrl: chosenUrl,
            fileFormat: txtUrl ? 'txt' : 'html',
            infoUrl: `https://www.gutenberg.org/ebooks/${book.id}`,
          });
        }
      }

      if (openLibSettled.status === 'fulfilled' && Array.isArray(openLibSettled.value?.docs)) {
        for (const docItem of openLibSettled.value.docs) {
          const iaId = Array.isArray(docItem.ia) ? String(docItem.ia[0] || '').trim() : '';
          if (!iaId || !docItem.public_scan_b) continue;
          const safeIa = iaId.replace(/[^a-zA-Z0-9._-]/g, '');
          if (!safeIa) continue;
          const pdfUrl = `https://archive.org/download/${safeIa}/${safeIa}.pdf`;
          const authors = Array.isArray(docItem.author_name)
            ? docItem.author_name.slice(0, 2).join(', ')
            : 'Unknown';
          items.push({
            id: `ol_${safeIa}`,
            source: 'openlibrary',
            title: String(docItem.title || 'Untitled').slice(0, 220),
            author: authors || 'Unknown',
            language:
              Array.isArray(docItem.language) && docItem.language[0]
                ? String(docItem.language[0])
                : 'en',
            subjects: Array.isArray(docItem.subject) ? docItem.subject.slice(0, 3).map(String) : [],
            downloadUrl: pdfUrl,
            fileFormat: 'pdf',
            infoUrl: `https://openlibrary.org${String(docItem.key || '')}`,
          });
          if (items.length >= 14) break;
        }
      }

      return res.json({ items });
    } catch (error) {
      console.error('Online book search error:', error);
      return res.status(500).json({ error: 'Failed to search online book libraries.' });
    }
  });

  app.get('/api/books/download-url', async (req, res) => {
    try {
      const rawUrl = String(req.query.url || '').trim();
      const rawFilename = String(req.query.filename || 'textbook').trim();
      const safeUrl = isSafePublicHttpUrl(rawUrl);
      if (!safeUrl) {
        return res.status(400).json({ error: 'Invalid or unsafe book URL.' });
      }

      const upstream = await fetch(safeUrl.toString(), {
        redirect: 'follow',
        signal: AbortSignal.timeout(25000),
      });
      if (!upstream.ok || !isSafePublicHttpUrl(upstream.url)) {
        return res.status(502).json({ error: `Remote server returned status ${upstream.status}.` });
      }

      const maxDownloadBytes = 25 * 1024 * 1024;
      const declaredLen = Number(upstream.headers.get('content-length') || 0);
      if (declaredLen > maxDownloadBytes) {
        return res.status(413).json({ error: 'Remote book exceeds the 25 MB direct import limit.' });
      }

      const arrayBuf = await upstream.arrayBuffer();
      if (arrayBuf.byteLength > maxDownloadBytes) {
        return res.status(413).json({ error: 'Remote book exceeds the 25 MB direct import limit.' });
      }

      const contentType = upstream.headers.get('content-type') || 'application/octet-stream';
      const cleanName = rawFilename.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120) || 'textbook';
      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Disposition', `attachment; filename="${cleanName}"`);
      return res.send(Buffer.from(arrayBuf));
    } catch (error) {
      console.error('Online book download proxy error:', error);
      return res.status(502).json({ error: 'Failed to download book from internet URL.' });
    }
  });

  app.post('/api/books/import-url', async (req, res) => {
    try {
      const {
        url = '',
        titleHint = '',
        authorHint = '',
        targetLanguage = 'uz-latn',
      } = req.body ?? {};

      const safeUrl = isSafePublicHttpUrl(String(url));
      if (!safeUrl) {
        return res.status(400).json({ error: 'Please provide a valid public http(s) book URL.' });
      }

      const upstream = await fetch(safeUrl.toString(), {
        redirect: 'follow',
        signal: AbortSignal.timeout(25000),
      });
      if (!upstream.ok || !isSafePublicHttpUrl(upstream.url)) {
        return res.status(502).json({ error: `Could not fetch book URL (status ${upstream.status}).` });
      }

      const maxBytes = 20 * 1024 * 1024;
      const declaredLen = Number(upstream.headers.get('content-length') || 0);
      if (declaredLen > maxBytes) {
        return res.status(413).json({ error: 'Remote file exceeds 20 MB URL import limit.' });
      }

      const buffer = Buffer.from(await upstream.arrayBuffer());
      if (buffer.byteLength < 32) {
        return res.status(400).json({ error: 'Remote file is empty or unreadable.' });
      }
      if (buffer.byteLength > maxBytes) {
        return res.status(413).json({ error: 'Remote file exceeds 20 MB URL import limit.' });
      }

      const headerType = String(upstream.headers.get('content-type') || '')
        .split(';')[0]
        .trim()
        .toLowerCase();
      const pathname = safeUrl.pathname.toLowerCase();
      const isPdfMagic = buffer.subarray(0, 4).toString('ascii') === '%PDF';
      const isPdf = headerType === 'application/pdf' || pathname.endsWith('.pdf') || isPdfMagic;
      const isImage =
        headerType === 'image/png' ||
        headerType === 'image/jpeg' ||
        headerType === 'image/webp';

      const baseName =
        path.basename(safeUrl.pathname) ||
        (titleHint ? `${String(titleHint).slice(0, 60)}.${isPdf ? 'pdf' : 'txt'}` : 'online_book');
      const langName = getLanguageDisplayName(targetLanguage as AppLanguage);

      if (isPdf || isImage) {
        const mimeType = isPdf ? 'application/pdf' : headerType;
        const ai = getGeminiClient();
        const prompt = [
          'You are an expert textbook OCR and academic curriculum parser for Ustoz AI.',
          'Read the attached textbook document carefully.',
          'Extract:',
          '1. title, author (or "Unknown" if absent), original language, and estimated pageCount.',
          '2. inferredLevel: strictly "school", "lyceum", or "university".',
          '3. extractedText: clean faithful text (up to 35,000 characters).',
          `4. summary: concise 2-3 sentence overview in ${langName}.`,
          `5. chapters: structured chapter/topic tree in ${langName} (1 to 5 chapters, 1 to 5 topics each with excerpts, keyTerms, formulas, examples).`,
        ].join('\n');

        let filePart:
          | { inlineData: { mimeType: string; data: string } }
          | { fileData: { fileUri: string; mimeType: string } };
        let uploadedName: string | null = null;

        if (buffer.byteLength > 8 * 1024 * 1024) {
          const uploaded = await ai.files.upload({
            file: new Blob([new Uint8Array(buffer)], { type: mimeType }),
            config: { mimeType, displayName: baseName.slice(0, 120) },
          });
          uploadedName = uploaded.name ?? null;
          filePart = {
            fileData: { fileUri: uploaded.uri!, mimeType: uploaded.mimeType || mimeType },
          };
        } else {
          filePart = {
            inlineData: { mimeType, data: buffer.toString('base64') },
          };
        }

        try {
          const response = await generateWithResilience(ai, (model) => ({
            model,
            contents: { parts: [filePart, { text: prompt }] },
            config: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                required: [
                  'title',
                  'author',
                  'language',
                  'inferredLevel',
                  'extractedText',
                  'summary',
                  'pageCount',
                  'chapters',
                ],
                properties: {
                  title: { type: Type.STRING },
                  author: { type: Type.STRING },
                  language: { type: Type.STRING },
                  inferredLevel: { type: Type.STRING },
                  extractedText: { type: Type.STRING },
                  summary: { type: Type.STRING },
                  pageCount: { type: Type.INTEGER },
                  chapters: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      required: ['chapterId', 'title', 'topics'],
                      properties: {
                        chapterId: { type: Type.STRING },
                        title: { type: Type.STRING },
                        topics: {
                          type: Type.ARRAY,
                          items: {
                            type: Type.OBJECT,
                            required: [
                              'topicId',
                              'title',
                              'summary',
                              'excerpt',
                              'keyTerms',
                              'formulas',
                              'examples',
                            ],
                            properties: {
                              topicId: { type: Type.STRING },
                              title: { type: Type.STRING },
                              summary: { type: Type.STRING },
                              excerpt: { type: Type.STRING },
                              keyTerms: { type: Type.ARRAY, items: { type: Type.STRING } },
                              formulas: { type: Type.ARRAY, items: { type: Type.STRING } },
                              examples: { type: Type.ARRAY, items: { type: Type.STRING } },
                              pageRange: { type: Type.STRING },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          }));
          const parsed = JSON.parse((response.text ?? '').trim());
          const validLevels: EducationLevel[] = ['school', 'lyceum', 'university'];
          const inferredLevel: EducationLevel = validLevels.includes(parsed.inferredLevel)
            ? parsed.inferredLevel
            : 'lyceum';
          return res.json({
            title: String(parsed.title || titleHint || baseName).slice(0, 240),
            author: String(parsed.author || authorHint || 'Unknown').slice(0, 160),
            language: String(parsed.language || 'Unknown').slice(0, 32),
            inferredLevel,
            extractedText: String(parsed.extractedText || '').slice(0, 250000),
            summary: String(parsed.summary || '').slice(0, 4000),
            pageCount: Math.max(1, Number(parsed.pageCount) || 1),
            chapters: Array.isArray(parsed.chapters) ? parsed.chapters.slice(0, 20) : [],
            fileName: baseName.slice(0, 260),
            mimeType,
            fileSize: buffer.byteLength,
            sourceUrl: safeUrl.toString().slice(0, 2000),
          });
        } finally {
          if (uploadedName) {
            void ai.files.delete({ name: uploadedName }).catch(() => {});
          }
        }
      }

      // Text / HTML document import
      const rawText = buffer.toString('utf8');
      const cleanText =
        headerType.includes('html') || rawText.slice(0, 500).toLowerCase().includes('<html')
          ? stripHtmlToPlainText(rawText)
          : rawText.replace(/\r\n/g, '\n').trim();

      if (cleanText.length < 40) {
        return res.status(400).json({ error: 'The fetched URL does not contain readable book text.' });
      }

      const fallbackTitle = String(titleHint || baseName.replace(/\.[^.]+$/, '') || 'Online Book').slice(0, 240);
      const fallbackAuthor = String(authorHint || 'Unknown').slice(0, 160);
      const sampleForAi = cleanText.slice(0, 45000);

      try {
        const ai = getGeminiClient();
        const textPrompt = [
          'You are an expert textbook curriculum organizer for Ustoz AI.',
          `Analyze this imported online book text and organize it for teaching in ${langName}.`,
          `Known title hint: "${fallbackTitle}". Author hint: "${fallbackAuthor}".`,
          'Return JSON with: title, author, language, inferredLevel ("school" | "lyceum" | "university"), summary (2-3 sentences in target language), pageCount (estimate), and chapters (1 to 4 chapters, 1 to 4 topics each with topicId, title, summary, excerpt from the source text, keyTerms, formulas, examples).',
          `Book Text Excerpt:\n${sampleForAi}`,
        ].join('\n\n');

        const response = await generateWithResilience(ai, (model) => ({
          model,
          contents: textPrompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              required: ['title', 'author', 'language', 'inferredLevel', 'summary', 'pageCount', 'chapters'],
              properties: {
                title: { type: Type.STRING },
                author: { type: Type.STRING },
                language: { type: Type.STRING },
                inferredLevel: { type: Type.STRING },
                summary: { type: Type.STRING },
                pageCount: { type: Type.INTEGER },
                chapters: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    required: ['chapterId', 'title', 'topics'],
                    properties: {
                      chapterId: { type: Type.STRING },
                      title: { type: Type.STRING },
                      topics: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          required: ['topicId', 'title', 'summary', 'excerpt', 'keyTerms', 'formulas', 'examples'],
                          properties: {
                            topicId: { type: Type.STRING },
                            title: { type: Type.STRING },
                            summary: { type: Type.STRING },
                            excerpt: { type: Type.STRING },
                            keyTerms: { type: Type.ARRAY, items: { type: Type.STRING } },
                            formulas: { type: Type.ARRAY, items: { type: Type.STRING } },
                            examples: { type: Type.ARRAY, items: { type: Type.STRING } },
                            pageRange: { type: Type.STRING },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        }));

        const parsed = JSON.parse((response.text ?? '').trim());
        const validLevels: EducationLevel[] = ['school', 'lyceum', 'university'];
        const inferredLevel: EducationLevel = validLevels.includes(parsed.inferredLevel)
          ? parsed.inferredLevel
          : 'lyceum';
        const chapters =
          Array.isArray(parsed.chapters) && parsed.chapters.length > 0
            ? parsed.chapters.slice(0, 20)
            : buildFallbackChaptersFromText(fallbackTitle, cleanText);

        return res.json({
          title: String(parsed.title || fallbackTitle).slice(0, 240),
          author: String(parsed.author || fallbackAuthor).slice(0, 160),
          language: String(parsed.language || 'Unknown').slice(0, 32),
          inferredLevel,
          extractedText: cleanText.slice(0, 250000),
          summary: String(parsed.summary || cleanText.slice(0, 300)).slice(0, 4000),
          pageCount: Math.max(1, Number(parsed.pageCount) || Math.ceil(cleanText.length / 1800)),
          chapters,
          fileName: baseName.slice(0, 260),
          mimeType: 'text/plain',
          fileSize: buffer.byteLength,
          sourceUrl: safeUrl.toString().slice(0, 2000),
        });
      } catch {
        // Fallback deterministic structuring when AI key is absent or overloaded
        return res.json({
          title: fallbackTitle,
          author: fallbackAuthor,
          language: 'Unknown',
          inferredLevel: 'lyceum' as EducationLevel,
          extractedText: cleanText.slice(0, 250000),
          summary: cleanText.slice(0, 320).replace(/\s+/g, ' '),
          pageCount: Math.max(1, Math.ceil(cleanText.length / 1800)),
          chapters: buildFallbackChaptersFromText(fallbackTitle, cleanText),
          fileName: baseName.slice(0, 260),
          mimeType: 'text/plain',
          fileSize: buffer.byteLength,
          sourceUrl: safeUrl.toString().slice(0, 2000),
        });
      }
    } catch (error) {
      console.error('URL book import error:', error);
      const formatted = formatGeminiError(error, 'Failed to import book from URL.');
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/tutor/respond', async (req, res) => {
    try {
      const {
        bookTitle,
        topicTitle,
        topicExcerpt,
        keyTerms = [],
        formulas = [],
        examples = [],
        inferredLevel = 'lyceum',
        language = 'uz-latn',
        studentMessage = '',
        history = [],
        pillars = { concept: 0, examples: 0, independent: 0, application: 0 },
        mistakeCount = 0,
        avoidanceCount = 0,
        requestRepeat = false,
        passingMasteryPercent = 95,
      } = req.body ?? {};

      if (typeof topicTitle !== 'string' || !topicTitle.trim()) {
        return res.status(400).json({ error: 'topicTitle is required.' });
      }

      const passingThreshold = clampPassingThreshold(passingMasteryPercent);
      const ai = getGeminiClient();
      const langName = getLanguageDisplayName(language as AppLanguage);
      const currentPillars: MasteryPillars = {
        concept: Number(pillars?.concept) || 0,
        examples: Number(pillars?.examples) || 0,
        independent: Number(pillars?.independent) || 0,
        application: Number(pillars?.application) || 0,
      };
      const isBypass = detectTopicBypassAttempt(String(studentMessage || ''));
      const personaState = selectTutorPersonaState(
        Number(mistakeCount) || 0,
        (Number(avoidanceCount) || 0) + (isBypass ? 1 : 0)
      );

      const systemInstruction = [
        'You are Ustoz AI ("Sizning shaxsiy AI ustozingiz"), an academic personal tutor.',
        `Respond strictly in ${langName}.`,
        `Target learner academic level inferred from textbook: ${inferredLevel}. Calibrate rigor accordingly without asking the student to pick a level.`,
        buildPersonaDirective(personaState),
        'CRITICAL GROUNDING RULES:',
        '- Teach strictly from the provided textbook topic excerpt, terminology, formulas, and examples.',
        '- If requested information is absent or unreadable in the provided source excerpt, state that clearly rather than inventing facts.',
        '- Never act like a generic chatbot or include unrelated filler.',
        `- ${passingThreshold}% MASTERY GATE: The next topic stays strictly locked below ${passingThreshold}% mastery. Do NOT allow skipping ahead. If the student asks to skip or move to the next topic, politely remind them they must reach ${passingThreshold}% mastery on the current topic first, then ask a focused diagnostic question.`,
        '- Evaluate mastery across 4 pillars (0..100 each): concept (conceptual understanding), examples (producing/analyzing new examples), independent (solving without copying), application (applying formulas/ideas to new problems).',
        '- Only raise pillar scores when the student genuinely demonstrates understanding in their answers. Never inflate scores on empty greetings, guesses, or avoidance.',
      ].join('\n');

      const recentTurns = Array.isArray(history)
        ? history
            .slice(-10)
            .map((m: { role?: string; text?: string }) => `${m.role === 'student' ? 'Student' : 'Tutor'}: ${m.text ?? ''}`)
            .join('\n')
        : '';

      const userPrompt = [
        `Textbook: ${bookTitle ?? 'Uploaded Textbook'}`,
        `Current Topic: ${topicTitle}`,
        `Key Terms: ${Array.isArray(keyTerms) ? keyTerms.join(', ') : ''}`,
        `Formulas: ${Array.isArray(formulas) ? formulas.join('; ') : ''}`,
        `Book Examples: ${Array.isArray(examples) ? examples.join(' | ') : ''}`,
        `Source Excerpt:\n${String(topicExcerpt || '').slice(0, 12000)}`,
        `Current Mastery Pillars: ${JSON.stringify(currentPillars)}`,
        `Recent Conversation:\n${recentTurns || '(Start of topic lesson)'}`,
        requestRepeat
          ? 'ACTION: The student asked to repeat and re-explain the current concept using a clearer step-by-step angle and a fresh example, followed by a check question.'
          : isBypass
            ? `STUDENT MESSAGE (BYPASS ATTEMPT DETECTED): "${studentMessage}". Politely refuse to skip ahead, remind them of the ${passingThreshold}% mastery rule on "${topicTitle}", and give a targeted check question.`
            : studentMessage
              ? `STUDENT MESSAGE: "${studentMessage}"`
              : `ACTION: Start teaching "${topicTitle}" step by step from the textbook excerpt, give a clear explanation using the book's exact terminology/examples, and end with one diagnostic check question.`,
      ].join('\n\n');

      const response = await generateWithResilience(ai, (model) => ({
        model,
        contents: userPrompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            required: [
              'tutorReply',
              'pillars',
              'weakSkills',
              'isMistake',
              'isAvoidance',
            ],
            properties: {
              tutorReply: { type: Type.STRING },
              pillars: {
                type: Type.OBJECT,
                required: ['concept', 'examples', 'independent', 'application'],
                properties: {
                  concept: { type: Type.INTEGER },
                  examples: { type: Type.INTEGER },
                  independent: { type: Type.INTEGER },
                  application: { type: Type.INTEGER },
                },
              },
              weakSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
              isMistake: { type: Type.BOOLEAN },
              isAvoidance: { type: Type.BOOLEAN },
            },
          },
        },
      }));

      const parsed = JSON.parse((response.text ?? '{}').trim());
      const nextPillars = mergeMasteryEvaluation(
        currentPillars,
        parsed.pillars ?? {},
        isBypass
      );
      const nextMistakes = (Number(mistakeCount) || 0) + (parsed.isMistake ? 1 : 0);
      const nextAvoidance =
        (Number(avoidanceCount) || 0) + (parsed.isAvoidance || isBypass ? 1 : 0);
      const nextPersona = selectTutorPersonaState(nextMistakes, nextAvoidance);
      const masteryScore = computeWeightedMastery(nextPillars);
      const unlockedNext = canUnlockNextTopic(masteryScore, passingThreshold);

      return res.json({
        tutorReply: String(parsed.tutorReply || ''),
        pillars: nextPillars,
        masteryScore,
        unlockedNext,
        weakSkills: Array.isArray(parsed.weakSkills)
          ? parsed.weakSkills.slice(0, 8).map(String)
          : [],
        mistakeCount: nextMistakes,
        avoidanceCount: nextAvoidance,
        personaState: nextPersona,
        avatarExpression: getExpressionForPersona(nextPersona, masteryScore, passingThreshold),
        bypassBlocked: isBypass,
      });
    } catch (error) {
      console.error('Tutor respond error:', error);
      const formatted = formatGeminiError(error, 'Tutor response failed.');
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/tutor/notes', async (req, res) => {
    try {
      const {
        bookTitle,
        topicTitle,
        topicExcerpt,
        language = 'uz-latn',
        history = [],
        weakSkills = [],
      } = req.body ?? {};

      if (typeof topicTitle !== 'string' || !topicTitle.trim()) {
        return res.status(400).json({ error: 'topicTitle is required.' });
      }

      const ai = getGeminiClient();
      const langName = getLanguageDisplayName(language as AppLanguage);
      const transcript = Array.isArray(history)
        ? history
            .slice(-20)
            .map((m: { role?: string; text?: string }) => `${m.role === 'student' ? 'Student' : 'Tutor'}: ${m.text ?? ''}`)
            .join('\n')
        : '';

      const response = await generateWithResilience(ai, (model) => ({
        model,
        contents: [
          `Create structured study notes strictly in ${langName} based on the uploaded textbook and actual lesson.`,
          `Textbook: ${bookTitle ?? ''}`,
          `Topic: ${topicTitle}`,
          `Textbook Excerpt:\n${String(topicExcerpt || '').slice(0, 12000)}`,
          `Lesson Transcript:\n${transcript}`,
          `Observed Weak Areas: ${Array.isArray(weakSkills) ? weakSkills.join(', ') : ''}`,
          'Only include facts, definitions, formulas, and examples present in the textbook excerpt or discussed in the lesson.',
        ].join('\n\n'),
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            required: [
              'keyConcepts',
              'definitions',
              'formulas',
              'examples',
              'commonMistakes',
              'recap',
            ],
            properties: {
              keyConcepts: { type: Type.ARRAY, items: { type: Type.STRING } },
              definitions: { type: Type.ARRAY, items: { type: Type.STRING } },
              formulas: { type: Type.ARRAY, items: { type: Type.STRING } },
              examples: { type: Type.ARRAY, items: { type: Type.STRING } },
              commonMistakes: { type: Type.ARRAY, items: { type: Type.STRING } },
              recap: { type: Type.STRING },
            },
          },
        },
      }));

      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json({
        keyConcepts: Array.isArray(parsed.keyConcepts) ? parsed.keyConcepts.slice(0, 12) : [],
        definitions: Array.isArray(parsed.definitions) ? parsed.definitions.slice(0, 12) : [],
        formulas: Array.isArray(parsed.formulas) ? parsed.formulas.slice(0, 12) : [],
        examples: Array.isArray(parsed.examples) ? parsed.examples.slice(0, 12) : [],
        commonMistakes: Array.isArray(parsed.commonMistakes)
          ? parsed.commonMistakes.slice(0, 12)
          : [],
        recap: String(parsed.recap || ''),
      });
    } catch (error) {
      console.error('Notes generation error:', error);
      const formatted = formatGeminiError(error, 'Failed to generate lesson notes.');
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/tutor/flashcards', async (req, res) => {
    try {
      const {
        bookTitle,
        chapterTitle,
        topics = [],
        language = 'uz-latn',
      } = req.body ?? {};

      if (!Array.isArray(topics) || topics.length === 0) {
        return res.status(400).json({ error: 'topics array is required.' });
      }

      const ai = getGeminiClient();
      const langName = getLanguageDisplayName(language as AppLanguage);
      const chapterDigest = topics
        .slice(0, 14)
        .map(
          (tp: {
            title?: string;
            summary?: string;
            excerpt?: string;
            keyTerms?: string[];
            formulas?: string[];
          }) =>
            [
              `Topic: ${String(tp.title || '')}`,
              tp.summary ? `Summary: ${String(tp.summary).slice(0, 400)}` : '',
              Array.isArray(tp.keyTerms) && tp.keyTerms.length > 0
                ? `Key Terms: ${tp.keyTerms.join(', ')}`
                : '',
              Array.isArray(tp.formulas) && tp.formulas.length > 0
                ? `Formulas: ${tp.formulas.join('; ')}`
                : '',
              tp.excerpt ? `Excerpt: ${String(tp.excerpt).slice(0, 900)}` : '',
            ]
              .filter(Boolean)
              .join('\n')
        )
        .join('\n\n---\n\n');

      const response = await generateWithResilience(ai, (model) => ({
        model,
        contents: [
          `Extract 8 to 16 concise, high-value study flashcards strictly in ${langName} from the textbook chapter below.`,
          `Textbook: ${String(bookTitle || '')}`,
          `Chapter: ${String(chapterTitle || '')}`,
          `Chapter Material:\n${chapterDigest.slice(0, 14000)}`,
          'Rules:',
          '1. Front ("term") must be a single clear concept, key term, rule, or formula name.',
          '2. Back ("definition") must be a crisp, accurate 1-2 sentence explanation grounded strictly in this textbook chapter.',
          '3. Include a short concrete "example" or formula whenever helpful.',
          '4. Set "topicTitle" to the matching topic title from the chapter and "kind" to "term", "formula", or "concept".',
        ].join('\n\n'),
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              required: ['term', 'definition', 'topicTitle', 'kind'],
              properties: {
                term: { type: Type.STRING },
                definition: { type: Type.STRING },
                example: { type: Type.STRING },
                topicTitle: { type: Type.STRING },
                kind: { type: Type.STRING },
              },
            },
          },
        },
      }));

      const parsed = JSON.parse((response.text ?? '[]').trim());
      const cards = Array.isArray(parsed)
        ? parsed
            .filter(
              (item: { term?: unknown; definition?: unknown }) =>
                typeof item?.term === 'string' &&
                item.term.trim() &&
                typeof item?.definition === 'string' &&
                item.definition.trim()
            )
            .slice(0, 20)
            .map(
              (item: {
                term: string;
                definition: string;
                example?: string;
                topicTitle?: string;
                kind?: string;
              }) => ({
                term: item.term.trim().slice(0, 160),
                definition: item.definition.trim().slice(0, 480),
                example: item.example ? String(item.example).trim().slice(0, 260) : undefined,
                topicTitle: String(item.topicTitle || chapterTitle || '').trim().slice(0, 160),
                kind:
                  item.kind === 'formula' || item.kind === 'concept' || item.kind === 'term'
                    ? item.kind
                    : 'term',
              })
            )
        : [];

      return res.json({ cards });
    } catch (error) {
      console.error('Flashcards generation error:', error);
      const formatted = formatGeminiError(error, 'Failed to generate chapter flashcards.');
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/tutor/speak', async (req, res) => {
    try {
      const { text, language = 'uz-latn', voiceName } = req.body ?? {};
      const cleanText = String(text || '').trim().slice(0, 2500);
      if (!cleanText) {
        return res.status(400).json({ error: 'text is required.' });
      }

      const selectedVoice = sanitizeVoiceName(voiceName);
      const ai = getGeminiAudioClient();
      const langName = getLanguageDisplayName(language as AppLanguage);
      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: cleanText,
                speechMetadata: {
                  style: `Clear, warm academic tutor speaking in ${langName}`,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: selectedVoice },
            },
          },
        },
      });

      const audioPart = response.candidates?.[0]?.content?.parts?.find(
        (p) => Boolean(p.inlineData?.data)
      );
      const audioBase64 = audioPart?.inlineData?.data;
      if (!audioBase64) {
        return res.status(502).json({ error: 'TTS model returned empty audio.' });
      }

      return res.json({
        audioBase64,
        mimeType: audioPart?.inlineData?.mimeType || 'audio/wav',
      });
    } catch (error) {
      console.error('Tutor TTS error:', error);
      const formatted = formatGeminiError(error, 'Failed to generate tutor speech.');
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const server = http.createServer(app);
  server.requestTimeout = 30 * 60 * 1000;
  server.headersTimeout = 60 * 1000;

  // Real-time Gemini Live API WebSocket bridge (/api/live)
  const wss = new WebSocketServer({ server, path: '/api/live' });
  wss.on('connection', (clientWs: WebSocket) => {
    let liveSession: Awaited<ReturnType<GoogleGenAI['live']['connect']>> | null = null;
    let closed = false;
    let readySent = false;
    const pendingMessages: Array<
      { kind: 'audio'; data: string } | { kind: 'text'; text: string }
    > = [];

    const sendJson = (payload: unknown) => {
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify(payload));
      }
    };

    const emitReadyOnce = () => {
      if (!closed && !readySent && liveSession) {
        readySent = true;
        sendJson({ type: 'ready' });
      }
    };

    clientWs.on('message', async (raw) => {
      try {
        const msg = JSON.parse(raw.toString());

        if (msg.type === 'start') {
          const ai = getGeminiAudioClient();
          const langName = getLanguageDisplayName((msg.language || 'uz-latn') as AppLanguage);
          const persona = (msg.personaState || 'early_patient') as PersonaState;
          const passingThreshold = clampPassingThreshold(msg.passingMasteryPercent);
          const systemInstruction = [
            'You are Ustoz AI ("Sizning shaxsiy AI ustozingiz"), an academic voice tutor.',
            `Speak strictly in ${langName}.`,
            `Academic level: ${msg.inferredLevel || 'lyceum'}.`,
            buildPersonaDirective(persona),
            `Topic: "${msg.topicTitle || 'Textbook Lesson'}" from "${msg.bookTitle || 'Textbook'}".`,
            `Teach strictly from the uploaded textbook excerpt below. Never invent facts not in the book, and encourage reaching ${passingThreshold}% mastery.`,
            'Respond promptly to spoken study commands such as repeating slower, explaining simpler, giving a new example, reading key formulas, checking answers, or asking a practice question.',
            `Textbook Excerpt:\n${String(msg.topicExcerpt || '').slice(0, 8000)}`,
          ].join('\n');

          const selectedVoice = sanitizeVoiceName(msg.voiceName);

          liveSession = await ai.live.connect({
            model: 'gemini-3.8-live',
            config: {
              responseModalities: [Modality.AUDIO],
              inputAudioTranscription: {},
              outputAudioTranscription: {},
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: selectedVoice },
                },
              },
              systemInstruction,
            },
            callbacks: {
              onopen: () => {
                if (liveSession) emitReadyOnce();
              },
              onmessage: (message: LiveServerMessage) => {
                if (closed) return;
                const content = message.serverContent;
                if (content?.inputTranscription?.text) {
                  sendJson({ type: 'input_transcript', text: content.inputTranscription.text });
                }
                if (content?.outputTranscription?.text) {
                  sendJson({ type: 'output_transcript', text: content.outputTranscription.text });
                }
                for (const part of content?.modelTurn?.parts ?? []) {
                  if (part.inlineData?.data) {
                    sendJson({
                      type: 'audio',
                      data: part.inlineData.data,
                      mimeType: part.inlineData.mimeType || 'audio/pcm;rate=24000',
                    });
                  }
                }
                if (content?.interrupted) {
                  sendJson({ type: 'interrupted' });
                }
                if (content?.turnComplete) {
                  sendJson({ type: 'turn_complete' });
                }
              },
              onerror: (err) => {
                console.error('Gemini Live stream error:', err);
                sendJson({
                  type: 'error',
                  error: err instanceof Error ? err.message : 'Gemini Live stream error.',
                });
              },
              onclose: () => {
                sendJson({ type: 'closed' });
              },
            },
          });

          if (closed) {
            liveSession.close();
            liveSession = null;
            return;
          }

          emitReadyOnce();

          while (pendingMessages.length > 0 && liveSession) {
            const queued = pendingMessages.shift()!;
            if (queued.kind === 'audio') {
              liveSession.sendRealtimeInput({
                audio: { data: queued.data, mimeType: 'audio/pcm;rate=16000' },
              });
            } else {
              liveSession.sendRealtimeInput({ text: queued.text });
            }
          }

          if (msg.initialPrompt && liveSession) {
            liveSession.sendRealtimeInput({ text: String(msg.initialPrompt) });
          }
          return;
        }

        if (msg.type === 'audio' && typeof msg.data === 'string') {
          if (liveSession) {
            liveSession.sendRealtimeInput({
              audio: { data: msg.data, mimeType: 'audio/pcm;rate=16000' },
            });
          } else if (pendingMessages.length < 25) {
            pendingMessages.push({ kind: 'audio', data: msg.data });
          }
          return;
        }

        if (msg.type === 'text' && typeof msg.text === 'string') {
          if (liveSession) {
            liveSession.sendRealtimeInput({ text: msg.text });
          } else {
            pendingMessages.push({ kind: 'text', text: msg.text });
          }
          return;
        }

        if (msg.type === 'stop' && liveSession) {
          liveSession.close();
          liveSession = null;
        }
      } catch (error) {
        console.error('Live WebSocket error:', error);
        const message = error instanceof Error ? error.message : 'Live session error.';
        sendJson({ type: 'error', error: message });
      }
    });

    clientWs.on('close', () => {
      closed = true;
      try {
        liveSession?.close();
      } catch {
        // ignore close errors
      }
      liveSession = null;
    });
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Ustoz AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Ustoz AI server:', err);
  process.exit(1);
});
