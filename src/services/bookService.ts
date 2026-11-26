import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  deleteObject,
  getDownloadURL,
  ref as storageRef,
  uploadBytes,
} from 'firebase/storage';
import { db, handleFirestoreError, OperationType, storage } from '../firebase';
import type { AppLanguage, BookRecord } from '../types';

const ALLOWED_TYPES = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
]);

const MAX_FILE_BYTES = 1024 * 1024 * 1024;

export function inferBookMimeType(file: File): string {
  const raw = (file.type || '').toLowerCase().split(';')[0].trim();
  if (raw === 'image/jpg') return 'image/jpeg';
  if (ALLOWED_TYPES.has(raw)) return raw;
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.pdf')) return 'application/pdf';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.webp')) return 'image/webp';
  return raw;
}

export function sanitizeChaptersForFirestore(
  chapters: BookRecord['chapters'] | undefined | null
): BookRecord['chapters'] {
  if (!Array.isArray(chapters)) return [];
  return chapters.slice(0, 100).map((ch, cIdx) => {
    const cleanTopics = Array.isArray(ch?.topics)
      ? ch.topics.slice(0, 50).map((tp, tIdx) => {
          const cleanTopic: BookRecord['chapters'][number]['topics'][number] = {
            topicId: String(tp?.topicId || `topic_${cIdx + 1}_${tIdx + 1}`).slice(0, 128),
            title: String(tp?.title || `Topic ${tIdx + 1}`).slice(0, 240),
            summary: String(tp?.summary || '').slice(0, 2000),
            excerpt: String(tp?.excerpt || '').slice(0, 20000),
            keyTerms: Array.isArray(tp?.keyTerms)
              ? tp.keyTerms.map((k) => String(k || '').trim()).filter(Boolean).slice(0, 30)
              : [],
            formulas: Array.isArray(tp?.formulas)
              ? tp.formulas.map((f) => String(f || '').trim()).filter(Boolean).slice(0, 30)
              : [],
            examples: Array.isArray(tp?.examples)
              ? tp.examples.map((ex) => String(ex || '').trim()).filter(Boolean).slice(0, 30)
              : [],
          };
          if (typeof tp?.pageRange === 'string' && tp.pageRange.trim()) {
            cleanTopic.pageRange = tp.pageRange.trim().slice(0, 64);
          }
          return cleanTopic;
        })
      : [];
    return {
      chapterId: String(ch?.chapterId || `ch_${cIdx + 1}`).slice(0, 128),
      title: String(ch?.title || `Chapter ${cIdx + 1}`).slice(0, 240),
      topics: cleanTopics,
    };
  });
}

export function downloadBookTextDocument(book: BookRecord): void {
  const lines: string[] = [
    book.title,
    `Author: ${book.author || 'Unknown'}`,
    `Level: ${book.inferredLevel} | Language: ${book.language || 'Unknown'}`,
    '',
  ];
  if (book.summary) {
    lines.push('=== SUMMARY ===', book.summary, '');
  }
  for (const ch of book.chapters || []) {
    lines.push(`## ${ch.title}`);
    for (const tp of ch.topics || []) {
      lines.push(`### ${tp.title}`);
      if (tp.summary) lines.push(tp.summary);
      if (tp.keyTerms?.length) lines.push(`Key terms: ${tp.keyTerms.join(', ')}`);
      if (tp.formulas?.length) lines.push(`Formulas: ${tp.formulas.join('; ')}`);
      if (tp.excerpt) lines.push(tp.excerpt);
      lines.push('');
    }
  }
  if (book.extractedText) {
    lines.push('=== FULL TEXT ===', book.extractedText);
  }
  const safeBase = (book.title || book.bookId || 'textbook')
    .replace(/[^a-zA-Z0-9._-]+/g, '_')
    .slice(0, 64);
  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = `${safeBase}.txt`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
}

export async function extractBookBinary(
  file: File,
  targetLanguage: AppLanguage
): Promise<{
  title: string;
  author: string;
  language: string;
  inferredLevel: BookRecord['inferredLevel'];
  extractedText: string;
  summary: string;
  pageCount: number;
  chapters: BookRecord['chapters'];
}> {
  const normalizedMime =
    inferBookMimeType(file) ||
    (file.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/jpeg');

  const extractResponse = await fetch('/api/books/extract', {
    method: 'POST',
    headers: {
      'Content-Type': normalizedMime,
      'X-File-Name': encodeURIComponent(file.name),
      'X-Target-Language': targetLanguage,
    },
    body: file,
  });

  if (!extractResponse.ok) {
    const errBody = await extractResponse.json().catch(() => ({}));
    throw new Error(errBody.error || `OCR extraction failed (${extractResponse.status}).`);
  }

  return extractResponse.json();
}

export function subscribeUserBooks(
  uid: string,
  onData: (books: BookRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, 'books'), where('ownerId', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => d.data() as BookRecord);
      items.sort((a, b) => a.title.localeCompare(b.title));
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'books');
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function uploadAndExtractBook(params: {
  uid: string;
  file: File;
  targetLanguage: AppLanguage;
  replaceBookId?: string;
  onStage?: (stage: 'uploading' | 'extracting' | 'saving') => void;
}): Promise<BookRecord> {
  const { uid, file, targetLanguage, replaceBookId, onStage } = params;
  const mimeType = inferBookMimeType(file);

  if (!ALLOWED_TYPES.has(mimeType)) {
    throw new Error('Unsupported format. Please upload a PDF or PNG/JPG/WEBP page image.');
  }
  if (file.size <= 0 || file.size > MAX_FILE_BYTES) {
    throw new Error('File must be between 1 byte and 1 GB.');
  }

  const bookId = replaceBookId || `book_${uid.slice(0, 8)}_${Date.now()}`;
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120) || 'textbook.pdf';
  const path = `users/${uid}/books/${bookId}/${safeName}`;

  onStage?.('uploading');
  const fileRef = storageRef(storage, path);

  // Storage upload is best-effort so CORS/unprovisioned Storage never blocks saving the extracted book to Firestore
  const storageTask: Promise<{ storagePath: string; downloadUrl: string }> = (async () => {
    try {
      await uploadBytes(fileRef, file, { contentType: mimeType });
      const url = await getDownloadURL(fileRef);
      return {
        storagePath: path.slice(0, 500),
        downloadUrl: (url || '').slice(0, 2000),
      };
    } catch {
      return {
        storagePath: '',
        downloadUrl: '',
      };
    }
  })();

  const extractTask = extractBookBinary(file, targetLanguage).then((res) => {
    onStage?.('extracting');
    return res;
  });

  const [storageInfo, extracted] = await Promise.all([storageTask, extractTask]);

  onStage?.('saving');
  const cleanChapters = sanitizeChaptersForFirestore(extracted.chapters);
  const firstTopicId = cleanChapters[0]?.topics?.[0]?.topicId || '';
  const record: BookRecord = {
    bookId,
    ownerId: uid,
    title: (extracted.title || file.name || 'Untitled Book').slice(0, 240),
    author: (extracted.author || 'Unknown').slice(0, 160),
    language: (extracted.language || 'Unknown').slice(0, 32),
    inferredLevel: extracted.inferredLevel || 'lyceum',
    fileName: (file.name || 'textbook.pdf').slice(0, 260),
    mimeType: mimeType.slice(0, 120),
    fileSize: Math.max(0, Math.min(Math.round(Number(file.size) || 0), MAX_FILE_BYTES)),
    storagePath: storageInfo.storagePath,
    downloadUrl: storageInfo.downloadUrl,
    processingStatus: 'ready',
    extractedText: (extracted.extractedText || '').slice(0, 250000),
    summary: (extracted.summary || '').slice(0, 4000),
    pageCount: Math.max(0, Math.min(5000, Math.round(Number(extracted.pageCount) || 1))),
    chapters: cleanChapters,
    lastTopicId: firstTopicId.slice(0, 128),
    masteryAverage: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    if (replaceBookId) {
      const { createdAt: _omit, ...updatable } = record;
      await updateDoc(doc(db, 'books', bookId), updatable);
    } else {
      await setDoc(doc(db, 'books', bookId), record);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `books/${bookId}`);
  }

  return record;
}

export async function ensureSchoolBookInFirestore(
  uid: string,
  book: BookRecord
): Promise<void> {
  if (book.ownerId === uid) return;
  const payload: BookRecord = {
    bookId: book.bookId,
    ownerId: uid,
    title: book.title.slice(0, 240),
    author: (book.author || 'Unknown').slice(0, 160),
    language: (book.language || 'O‘zbek tili').slice(0, 32),
    inferredLevel: book.inferredLevel,
    fileName: (book.fileName || `${book.bookId}.pdf`).slice(0, 260),
    mimeType: (book.mimeType || 'application/pdf').slice(0, 120),
    fileSize: Math.max(0, Math.min(Number(book.fileSize) || 0, MAX_FILE_BYTES)),
    storagePath: (book.storagePath || '').slice(0, 500),
    downloadUrl: (book.downloadUrl || '').slice(0, 2000),
    processingStatus: 'ready',
    extractedText: (book.extractedText || '').slice(0, 250000),
    summary: (book.summary || '').slice(0, 4000),
    pageCount: Math.max(1, Number(book.pageCount) || 1),
    chapters: Array.isArray(book.chapters) ? book.chapters : [],
    lastTopicId: book.lastTopicId || book.chapters?.[0]?.topics?.[0]?.topicId || '',
    masteryAverage: Math.round(Number(book.masteryAverage) || 0),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'books', book.bookId), payload, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `books/${book.bookId}`);
  }
}

export async function updateBookProgress(
  bookId: string,
  lastTopicId: string,
  masteryAverage: number
): Promise<void> {
  try {
    await updateDoc(doc(db, 'books', bookId), {
      lastTopicId,
      masteryAverage: Math.round(masteryAverage),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `books/${bookId}`);
  }
}

export async function deleteUserBook(book: BookRecord): Promise<void> {
  if (book.storagePath) {
    try {
      await deleteObject(storageRef(storage, book.storagePath));
    } catch {
      // Proceed to delete metadata if object was already removed
    }
  }
  try {
    await deleteDoc(doc(db, 'books', book.bookId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `books/${book.bookId}`);
  }
}

export interface OnlineBookSearchItem {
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

export interface ImportedOnlineBookPayload {
  title: string;
  author: string;
  language: string;
  inferredLevel: BookRecord['inferredLevel'];
  extractedText: string;
  summary: string;
  pageCount: number;
  chapters: BookRecord['chapters'];
  fileName: string;
  mimeType: string;
  fileSize: number;
  sourceUrl: string;
}

export async function searchOnlineBooks(queryText: string): Promise<OnlineBookSearchItem[]> {
  const res = await fetch(
    `/api/books/online-search?q=${encodeURIComponent(queryText.trim())}`
  );
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Online book search failed (${res.status}).`);
  }
  const data = (await res.json()) as { items?: OnlineBookSearchItem[] };
  return Array.isArray(data.items) ? data.items : [];
}

export async function importBookFromUrl(params: {
  url: string;
  titleHint?: string;
  authorHint?: string;
  targetLanguage: AppLanguage;
}): Promise<ImportedOnlineBookPayload> {
  const res = await fetch('/api/books/import-url', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Book import from URL failed (${res.status}).`);
  }
  return res.json();
}

export function buildOnlineDownloadProxyUrl(url: string, filename: string): string {
  return `/api/books/download-url?url=${encodeURIComponent(url)}&filename=${encodeURIComponent(filename)}`;
}

export async function saveImportedOnlineBook(params: {
  uid: string;
  imported: ImportedOnlineBookPayload;
}): Promise<BookRecord> {
  const { uid, imported } = params;
  const bookId = `book_${uid.slice(0, 8)}_${Date.now()}`;
  const cleanChapters = sanitizeChaptersForFirestore(imported.chapters);
  const firstTopicId = cleanChapters[0]?.topics?.[0]?.topicId || '';

  const record: BookRecord = {
    bookId,
    ownerId: uid,
    title: (imported.title || 'Online Book').slice(0, 240),
    author: (imported.author || 'Unknown').slice(0, 160),
    language: (imported.language || 'Unknown').slice(0, 32),
    inferredLevel: imported.inferredLevel || 'lyceum',
    fileName: (imported.fileName || 'online_book.txt').slice(0, 260),
    mimeType: (imported.mimeType || 'text/plain').slice(0, 120),
    fileSize: Math.max(0, Math.min(Math.round(Number(imported.fileSize) || 0), MAX_FILE_BYTES)),
    storagePath: '',
    downloadUrl: (imported.sourceUrl || '').slice(0, 2000),
    processingStatus: 'ready',
    extractedText: (imported.extractedText || '').slice(0, 250000),
    summary: (imported.summary || '').slice(0, 4000),
    pageCount: Math.max(0, Math.min(5000, Math.round(Number(imported.pageCount) || 1))),
    chapters: cleanChapters,
    lastTopicId: firstTopicId.slice(0, 128),
    masteryAverage: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'books', bookId), record);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `books/${bookId}`);
  }
  return record;
}

