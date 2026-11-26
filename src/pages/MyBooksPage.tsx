import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Download,
  FileText,
  Globe,
  GraduationCap,
  Link2,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  buildOnlineDownloadProxyUrl,
  deleteUserBook,
  downloadBookTextDocument,
  extractBookBinary,
  importBookFromUrl,
  inferBookMimeType,
  saveImportedOnlineBook,
  searchOnlineBooks,
  uploadAndExtractBook,
  type OnlineBookSearchItem,
} from '../services/bookService';
import { searchBooks, type MatchedBookTopic } from '../lib/bookSearch';
import {
  SCHOOL_SUBJECTS,
  getSchoolBookGrade,
  getSchoolBookSubject,
  isPersonalUploadedBook,
  isSchoolCatalogBook,
} from '../lib/schoolTextbooks';
import type { TranslationDictionary } from '../lib/i18n';
import type { AppLanguage, BookRecord } from '../types';

interface MyBooksPageProps {
  uid: string | null;
  isPreviewMode: boolean;
  books: BookRecord[];
  language: AppLanguage;
  onOpenLesson: (book: BookRecord, topicId?: string) => void;
  onLocalPreviewUpload?: (book: BookRecord) => void;
  onLocalPreviewDelete?: (bookId: string) => void;
  t: TranslationDictionary;
}

const GRADES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
type GradeFilter = number | 'all' | 'personal';
type AcquireMode = 'upload' | 'web';

export const MyBooksPage: React.FC<MyBooksPageProps> = ({
  uid,
  isPreviewMode,
  books,
  language,
  onOpenLesson,
  onLocalPreviewUpload,
  onLocalPreviewDelete,
  t,
}) => {
  const [search, setSearch] = useState('');
  const [gradeFilter, setGradeFilter] = useState<GradeFilter>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [selectedBookId, setSelectedBookId] = useState<string | null>(
    books[0]?.bookId || null
  );
  const [stage, setStage] = useState<'idle' | 'uploading' | 'extracting' | 'saving'>('idle');
  const [error, setError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [replaceTargetId, setReplaceTargetId] = useState<string | null>(null);

  // Internet acquisition state
  const [acquireMode, setAcquireMode] = useState<AcquireMode>('upload');
  const [onlineQuery, setOnlineQuery] = useState('');
  const [onlineSearching, setOnlineSearching] = useState(false);
  const [onlineResults, setOnlineResults] = useState<OnlineBookSearchItem[]>([]);
  const [hasSearchedOnline, setHasSearchedOnline] = useState(false);
  const [onlineUrl, setOnlineUrl] = useState('');
  const [importingTarget, setImportingTarget] = useState<string | null>(null);
  const [onlineSuccess, setOnlineSuccess] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);

  const personalBooksCount = useMemo(
    () => books.filter((b) => isPersonalUploadedBook(b)).length,
    [books]
  );

  const searchResults = useMemo(
    () =>
      searchBooks({
        books,
        query: search,
        gradeFilter,
        subjectFilter,
        getGrade: getSchoolBookGrade,
        getSubject: getSchoolBookSubject,
        isPersonal: isPersonalUploadedBook,
      }),
    [books, search, gradeFilter, subjectFilter]
  );

  const filteredBooks = useMemo(
    () => searchResults.map((res) => res.book),
    [searchResults]
  );

  const matchedTopicsByBookId = useMemo(() => {
    const map = new Map<string, MatchedBookTopic[]>();
    for (const res of searchResults) {
      if (res.matchedTopics.length > 0) {
        map.set(res.book.bookId, res.matchedTopics);
      }
    }
    return map;
  }, [searchResults]);

  const activeBook =
    filteredBooks.find((b) => b.bookId === selectedBookId) || filteredBooks[0] || null;
  const activeMatchedTopics = activeBook
    ? matchedTopicsByBookId.get(activeBook.bookId) || []
    : [];

  const levelLabel = (level: BookRecord['inferredLevel']) => {
    if (level === 'school') return t.levelSchool;
    if (level === 'university') return t.levelUniversity;
    return t.levelLyceum;
  };

  const handleFileSelected = async (file: File, replaceId?: string) => {
    setError(null);
    setOnlineSuccess(null);
    if (!uid && !isPreviewMode) {
      setError('Please sign in with Google or Apple ID to save textbooks to your private library.');
      return;
    }

    if (isPreviewMode && !uid) {
      try {
        setStage('extracting');
        const mimeType =
          inferBookMimeType(file) ||
          (file.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/jpeg');
        const extracted = await extractBookBinary(file, language);
        const previewBook: BookRecord = {
          bookId: replaceId || `preview_${Date.now()}`,
          ownerId: 'preview',
          title: extracted.title,
          author: extracted.author || 'Unknown',
          language: extracted.language || 'Unknown',
          inferredLevel: extracted.inferredLevel || 'lyceum',
          fileName: file.name,
          mimeType,
          fileSize: file.size,
          storagePath: '',
          downloadUrl: '',
          processingStatus: 'ready',
          extractedText: extracted.extractedText || '',
          summary: extracted.summary || '',
          pageCount: extracted.pageCount || 1,
          chapters: extracted.chapters || [],
          lastTopicId: extracted.chapters?.[0]?.topics?.[0]?.topicId || '',
          masteryAverage: 0,
        };
        onLocalPreviewUpload?.(previewBook);
        setSelectedBookId(previewBook.bookId);
        setSubjectFilter('all');
        setGradeFilter('personal');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Book extraction failed.');
      } finally {
        setStage('idle');
      }
      return;
    }

    if (!uid) return;
    try {
      const saved = await uploadAndExtractBook({
        uid,
        file,
        targetLanguage: language,
        replaceBookId: replaceId,
        onStage: (s) => setStage(s),
      });
      setSelectedBookId(saved.bookId);
      setSubjectFilter('all');
      setGradeFilter('personal');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload and extract textbook.');
    } finally {
      setStage('idle');
    }
  };

  const handleOnlineSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = onlineQuery.trim();
    if (!q) return;
    setError(null);
    setOnlineSuccess(null);
    setOnlineSearching(true);
    setHasSearchedOnline(true);
    try {
      const items = await searchOnlineBooks(q);
      setOnlineResults(items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to search online libraries.');
    } finally {
      setOnlineSearching(false);
    }
  };

  const handleImportFromWeb = async (params: {
    url: string;
    key: string;
    titleHint?: string;
    authorHint?: string;
  }) => {
    setError(null);
    setOnlineSuccess(null);
    if (!uid && !isPreviewMode) {
      setError('Please sign in with Google or Apple ID to save downloaded books to your library.');
      return;
    }

    const cleanUrl = params.url.trim();
    if (!cleanUrl) return;

    setImportingTarget(params.key);
    try {
      const imported = await importBookFromUrl({
        url: cleanUrl,
        titleHint: params.titleHint,
        authorHint: params.authorHint,
        targetLanguage: language,
      });

      if (isPreviewMode && !uid) {
        const previewBook: BookRecord = {
          bookId: `preview_web_${Date.now()}`,
          ownerId: 'preview',
          title: imported.title,
          author: imported.author || 'Unknown',
          language: imported.language || 'Unknown',
          inferredLevel: imported.inferredLevel || 'lyceum',
          fileName: imported.fileName,
          mimeType: imported.mimeType,
          fileSize: imported.fileSize,
          storagePath: '',
          downloadUrl: imported.sourceUrl,
          processingStatus: 'ready',
          extractedText: imported.extractedText || '',
          summary: imported.summary || '',
          pageCount: imported.pageCount || 1,
          chapters: imported.chapters || [],
          lastTopicId: imported.chapters?.[0]?.topics?.[0]?.topicId || '',
          masteryAverage: 0,
        };
        onLocalPreviewUpload?.(previewBook);
        setSelectedBookId(previewBook.bookId);
      } else if (uid) {
        const saved = await saveImportedOnlineBook({ uid, imported });
        setSelectedBookId(saved.bookId);
      }

      setSearch('');
      setSubjectFilter('all');
      setGradeFilter('personal');
      setOnlineSuccess(t.onlineImportedSuccess);
      if (params.key === 'direct-url') {
        setOnlineUrl('');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to import book from the internet.');
    } finally {
      setImportingTarget(null);
    }
  };

  const handleDelete = async (book: BookRecord) => {
    setError(null);
    if (isPreviewMode && !uid) {
      onLocalPreviewDelete?.(book.bookId);
      setConfirmDeleteId(null);
      return;
    }
    try {
      await deleteUserBook(book);
      setConfirmDeleteId(null);
      if (selectedBookId === book.bookId) {
        setSelectedBookId(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete book.');
    }
  };

  const formatGradeLabel = (grade: number) =>
    language === 'en' ? `${t.gradeSuffix} ${grade}` : `${grade}${t.gradeSuffix}`;

  const canModifyBook = (book: BookRecord) =>
    book.ownerId !== 'school_catalog' && !isSchoolCatalogBook(book);

  const safeDownloadName = (title: string, ext: string) =>
    `${(title || 'book').replace(/[^a-zA-Z0-9._-]+/g, '_').slice(0, 64)}.${ext}`;

  const hasActiveFilter =
    search.trim().length > 0 || gradeFilter !== 'all' || subjectFilter !== 'all';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-zinc-950 dark:text-white">{t.booksTitle}</h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">{t.booksSubtitle}</p>
        </div>

        <div
          data-testid="books-count-status"
          className="text-xs font-medium text-zinc-500 dark:text-zinc-400 tabular-nums"
        >
          {books.length} · {t.unlimitedBooksLabel}
        </div>
      </div>

      {/* Book Acquisition Panel: Upload File OR Download from Internet */}
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
        <div className="flex items-center gap-1 p-2 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60">
          <button
            type="button"
            data-testid="acquire-tab-upload"
            onClick={() => setAcquireMode('upload')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
              acquireMode === 'upload'
                ? 'bg-white dark:bg-zinc-900 text-zinc-950 dark:text-white border border-zinc-200 dark:border-zinc-700'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{t.onlineImportTabUpload}</span>
          </button>

          <button
            type="button"
            data-testid="acquire-tab-web"
            onClick={() => setAcquireMode('web')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
              acquireMode === 'web'
                ? 'bg-white dark:bg-zinc-900 text-blue-600 dark:text-blue-400 border border-zinc-200 dark:border-zinc-700'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{t.onlineImportTabWeb}</span>
          </button>
        </div>

        {acquireMode === 'upload' ? (
          <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-zinc-950 dark:text-white">
                {t.uploadDropLabel}
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.uploadFormatsHint}</p>
              {stage !== 'idle' && (
                <p className="text-xs font-medium text-blue-600 dark:text-blue-400 pt-1">
                  {stage === 'uploading'
                    ? t.uploadingStatus
                    : stage === 'extracting'
                      ? t.extractingStatus
                      : t.readyStatus}
                </p>
              )}
            </div>

            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf,image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleFileSelected(file);
                  e.target.value = '';
                }}
              />
              <input
                ref={replaceInputRef}
                type="file"
                accept=".pdf,application/pdf,image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file && replaceTargetId) void handleFileSelected(file, replaceTargetId);
                  setReplaceTargetId(null);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                disabled={stage !== 'idle'}
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[44px] px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors"
              >
                <Upload className="w-4 h-4" />
                <span>{t.ctaUploadBook}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6 space-y-5" data-testid="online-books-panel">
            <div className="space-y-1">
              <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">
                {t.onlineSearchTitle}
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.onlineEmptyHint}</p>
            </div>

            {/* Search Open Web Book Catalogs (Gutendex + Open Library) */}
            <form onSubmit={(e) => void handleOnlineSearch(e)} className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Globe className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <label htmlFor="online-book-search" className="sr-only">
                  {t.onlineSearchPlaceholder}
                </label>
                <input
                  id="online-book-search"
                  type="search"
                  value={onlineQuery}
                  onChange={(e) => setOnlineQuery(e.target.value)}
                  placeholder={t.onlineSearchPlaceholder}
                  className="w-full h-10 pl-10 pr-4 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm text-zinc-950 dark:text-white placeholder:text-zinc-400 focus:outline-2 focus:outline-blue-600"
                />
              </div>
              <button
                type="submit"
                disabled={onlineSearching || !onlineQuery.trim()}
                className="min-h-[40px] px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Search className="w-3.5 h-3.5" />
                <span>{onlineSearching ? t.onlineSearchingBtn : t.onlineSearchBtn}</span>
              </button>
            </form>

            {/* Online Search Results */}
            {hasSearchedOnline && (
              <div className="space-y-2">
                {onlineResults.length === 0 && !onlineSearching ? (
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 py-2">
                    {t.onlineNoResults}
                  </p>
                ) : (
                  <div className="divide-y divide-zinc-200 dark:divide-zinc-800 rounded-lg border border-zinc-200 dark:border-zinc-800 max-h-72 overflow-y-auto">
                    {onlineResults.map((item) => {
                      const isImporting = importingTarget === item.id;
                      const dlHref = buildOnlineDownloadProxyUrl(
                        item.downloadUrl,
                        safeDownloadName(item.title, item.fileFormat)
                      );
                      return (
                        <div
                          key={item.id}
                          className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="min-w-0 space-y-0.5">
                            <p className="text-sm font-semibold text-zinc-950 dark:text-white truncate">
                              {item.title}
                            </p>
                            <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                              {item.author} · {item.source === 'gutendex' ? 'Project Gutenberg' : 'Open Library'} · {item.fileFormat.toUpperCase()}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <button
                              type="button"
                              disabled={importingTarget !== null}
                              onClick={() =>
                                void handleImportFromWeb({
                                  url: item.downloadUrl,
                                  key: item.id,
                                  titleHint: item.title,
                                  authorHint: item.author,
                                })
                              }
                              className="min-h-[34px] px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                            >
                              <BookOpen className="w-3.5 h-3.5" />
                              <span>{isImporting ? t.onlineImportingBtn : t.onlineSaveToLibraryBtn}</span>
                            </button>

                            <a
                              href={dlHref}
                              download={safeDownloadName(item.title, item.fileFormat)}
                              className="min-h-[34px] px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>{t.onlineDownloadFileBtn}</span>
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Direct Public Book URL Import */}
            <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 space-y-2">
              <label
                htmlFor="online-direct-url"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                {t.onlineUrlLabel}
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Link2 className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="online-direct-url"
                    type="url"
                    value={onlineUrl}
                    onChange={(e) => setOnlineUrl(e.target.value)}
                    placeholder={t.onlineUrlPlaceholder}
                    className="w-full h-10 pl-10 pr-4 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm text-zinc-950 dark:text-white placeholder:text-zinc-400 focus:outline-2 focus:outline-blue-600"
                  />
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={importingTarget !== null || !onlineUrl.trim()}
                    onClick={() =>
                      void handleImportFromWeb({
                        url: onlineUrl,
                        key: 'direct-url',
                      })
                    }
                    className="min-h-[40px] px-4 py-2 rounded-lg bg-zinc-900 dark:bg-white hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-60 text-white dark:text-zinc-950 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>
                      {importingTarget === 'direct-url' ? t.onlineImportingBtn : t.onlineImportBtn}
                    </span>
                  </button>

                  {onlineUrl.trim().startsWith('http') && (
                    <a
                      href={buildOnlineDownloadProxyUrl(onlineUrl.trim(), 'textbook_download')}
                      download="textbook_download"
                      className="min-h-[40px] px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{t.onlineDownloadFileBtn}</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {onlineSuccess && (
        <div
          role="status"
          className="p-3.5 rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 text-sm flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{onlineSuccess}</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="p-3.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 text-sm flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Search & School Grade / Subject Filter */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <label htmlFor="book-search-input" className="sr-only">
              {t.searchBooksPlaceholder}
            </label>
            <input
              id="book-search-input"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchBooksPlaceholder}
              className="w-full h-11 pl-10 pr-10 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm text-zinc-950 dark:text-white placeholder:text-zinc-400 focus:outline-2 focus:outline-blue-600"
            />
            {search && (
              <button
                type="button"
                aria-label={t.searchClearBtn}
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="sm:w-56">
            <label htmlFor="book-subject-filter" className="sr-only">
              {t.allSubjectsLabel}
            </label>
            <select
              id="book-subject-filter"
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="w-full h-11 px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm text-zinc-950 dark:text-white focus:outline-2 focus:outline-blue-600"
            >
              <option value="all">{t.allSubjectsLabel}</option>
              {SCHOOL_SUBJECTS.map((subj) => (
                <option key={subj} value={subj}>
                  {subj}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={t.schoolLibraryBadge}>
          <button
            type="button"
            onClick={() => setGradeFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
              gradeFilter === 'all'
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800'
            }`}
          >
            {t.allGradesLabel}
          </button>
          {GRADES.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGradeFilter(g)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap tabular-nums ${
                gradeFilter === g
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800'
              }`}
            >
              {formatGradeLabel(g)}
            </button>
          ))}
          <button
            type="button"
            data-testid="filter-personal-books"
            onClick={() => {
              setGradeFilter('personal');
              setSubjectFilter('all');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap tabular-nums ${
              gradeFilter === 'personal'
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800'
            }`}
          >
            {t.personalBooksLabel} ({personalBooksCount})
          </button>
        </div>

        {hasActiveFilter && (
          <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="tabular-nums" data-testid="search-matches-count">
              {filteredBooks.length} {t.searchMatchesCountLabel}
            </span>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setGradeFilter('all');
                setSubjectFilter('all');
              }}
              className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
            >
              {t.searchClearBtn}
            </button>
          </div>
        )}
      </div>

      {/* Split Library View */}
      {filteredBooks.length === 0 ? (
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-10 text-center space-y-2">
          <BookOpen className="w-8 h-8 mx-auto text-zinc-400" />
          <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            {gradeFilter === 'personal' ? t.personalBooksEmpty : t.noBooksYet}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.uploadFirstBook}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Book List */}
          <div className="lg:col-span-5 space-y-2.5 max-h-[680px] overflow-y-auto pr-1">
            {filteredBooks.map((book) => {
              const selected = activeBook?.bookId === book.bookId;
              const topicCount = book.chapters.reduce(
                (acc, c) => acc + (c.topics?.length || 0),
                0
              );
              const isSchool = isSchoolCatalogBook(book);
              const matchedTopics = matchedTopicsByBookId.get(book.bookId) || [];
              return (
                <button
                  key={book.bookId}
                  type="button"
                  onClick={() => setSelectedBookId(book.bookId)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors duration-150 space-y-2 ${
                    selected
                      ? 'border-blue-600 dark:border-blue-400 bg-zinc-50 dark:bg-zinc-900'
                      : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 hover:bg-zinc-50 dark:hover:bg-zinc-900'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <p className="text-sm font-semibold text-zinc-950 dark:text-white truncate">
                        {book.title}
                      </p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate tabular-nums">
                        {isSchool
                          ? t.schoolLibraryBadge
                          : book.author && book.author !== 'Unknown'
                            ? `${t.personalBooksBadge} · ${book.author}`
                            : t.personalBooksBadge}{' '}
                        · {levelLabel(book.inferredLevel)} · {topicCount} {t.topicsLabel.toLowerCase()}
                      </p>
                    </div>
                    <FileText className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
                  </div>

                  {matchedTopics.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {matchedTopics.slice(0, 2).map((mt) => (
                        <span
                          key={mt.topicId}
                          className="text-[11px] px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 truncate max-w-full"
                        >
                          {mt.title}
                        </span>
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Book Structure & Actions */}
          {activeBook && (
            <div className="lg:col-span-7 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-5">
              <div className="flex flex-col gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-zinc-950 dark:text-white">
                    {activeBook.title}
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                    {activeBook.author} · {t.inferredLevelLabel}: {levelLabel(activeBook.inferredLevel)} · {activeBook.pageCount} pp. · {t.readyStatus}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenLesson(activeBook, activeBook.lastTopicId)}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>{t.resumeLesson}</span>
                  </button>

                  {activeBook.downloadUrl && activeBook.downloadUrl.startsWith('http') ? (
                    <a
                      href={
                        activeBook.storagePath
                          ? activeBook.downloadUrl
                          : buildOnlineDownloadProxyUrl(
                              activeBook.downloadUrl,
                              activeBook.fileName || `${activeBook.bookId}.pdf`
                            )
                      }
                      download={activeBook.fileName || `${activeBook.bookId}.pdf`}
                      className="min-h-[38px] px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{t.onlineDownloadFileBtn}</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => downloadBookTextDocument(activeBook)}
                      className="min-h-[38px] px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{t.onlineDownloadFileBtn}</span>
                    </button>
                  )}

                  {canModifyBook(activeBook) && (
                    <>
                      <button
                        type="button"
                        disabled={stage !== 'idle'}
                        onClick={() => {
                          setReplaceTargetId(activeBook.bookId);
                          replaceInputRef.current?.click();
                        }}
                        className="min-h-[38px] px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>{t.replaceFile}</span>
                      </button>

                      {confirmDeleteId === activeBook.bookId ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void handleDelete(activeBook)}
                            className="min-h-[38px] px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold whitespace-nowrap"
                          >
                            {t.deleteBook}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="min-h-[38px] px-2.5 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs"
                          >
                            ×
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(activeBook.bookId)}
                          aria-label={`${t.deleteBook} ${activeBook.title}`}
                          className="min-h-[38px] px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>{t.deleteBook}</span>
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Matched topics direct quick-jump bar */}
              {activeMatchedTopics.length > 0 && (
                <div className="rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/20 p-3.5 space-y-2">
                  <p className="text-xs font-semibold text-blue-700 dark:text-blue-300">
                    {t.searchMatchedTopicsLabel}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {activeMatchedTopics.map((mt) => (
                      <button
                        key={mt.topicId}
                        type="button"
                        onClick={() => onOpenLesson(activeBook, mt.topicId)}
                        className="px-2.5 py-1 rounded-md border border-blue-300 dark:border-blue-800 bg-white dark:bg-zinc-900 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-xs font-medium text-zinc-900 dark:text-zinc-100"
                      >
                        {mt.title}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeBook.summary && (
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {activeBook.summary}
                </p>
              )}

              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-zinc-950 dark:text-white">
                  {t.topicsLabel}
                </h3>
                {activeBook.chapters.map((chapter) => (
                  <div key={chapter.chapterId} className="space-y-2">
                    <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                      {chapter.title}
                    </p>
                    <div className="divide-y divide-zinc-200 dark:divide-zinc-800 rounded-lg border border-zinc-200 dark:border-zinc-800">
                      {chapter.topics.map((topic) => (
                        <div
                          key={topic.topicId}
                          className="p-3.5 flex items-center justify-between gap-4"
                        >
                          <div className="min-w-0 space-y-0.5">
                            <p className="text-sm font-medium text-zinc-950 dark:text-white truncate">
                              {topic.title}
                            </p>
                            <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-1">
                              {topic.summary}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onOpenLesson(activeBook, topic.topicId)}
                            className="min-h-[36px] px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-medium text-zinc-900 dark:text-zinc-100 whitespace-nowrap shrink-0"
                          >
                            {t.resumeLesson}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
