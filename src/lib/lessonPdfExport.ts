import type { TranslationDictionary } from './i18n';
import type {
  AppLanguage,
  BookRecord,
  BookTopic,
  EducationLevel,
  LessonNote,
  LessonSession,
} from '../types';

export interface LessonPdfExportInput {
  book: BookRecord;
  topic: BookTopic;
  lesson: LessonSession;
  notes: LessonNote[];
  practiceLevel: EducationLevel;
  language: AppLanguage;
  t: TranslationDictionary;
}

export interface LessonExportData {
  filename: string;
  exportedAtLabel: string;
  bookTitle: string;
  author: string;
  topicTitle: string;
  levelLabel: string;
  pageRange: string;
  masteryScore: number;
  unlockedNext: boolean;
  pillars: Array<{ label: string; value: number }>;
  weakSkills: string[];
  summary: string;
  keyTerms: string[];
  formulas: string[];
  examples: string[];
  excerpt: string;
  notes: LessonNote[];
  messages: LessonSession['messages'];
}

export function buildLessonPdfFilename(bookTitle: string, topicTitle: string): string {
  const raw = `${bookTitle}-${topicTitle}`
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9\u0400-\u04FF_-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();
  const slug = raw.slice(0, 72) || 'ustoz-lesson-notes';
  return `${slug}.pdf`;
}

export function buildLessonExportData(
  input: LessonPdfExportInput,
  now = new Date()
): LessonExportData {
  const { book, topic, lesson, notes, practiceLevel, language, t } = input;
  const levelLabel =
    practiceLevel === 'school'
      ? t.levelSchool
      : practiceLevel === 'university'
        ? t.levelUniversity
        : t.levelLyceum;

  const locale =
    language === 'ru'
      ? 'ru-RU'
      : language === 'uz-cyrl'
        ? 'uz-Cyrl-UZ'
        : language === 'uz-latn'
          ? 'uz-Latn-UZ'
          : 'en-US';

  let exportedAtLabel: string;
  try {
    exportedAtLabel = now.toLocaleDateString(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    exportedAtLabel = now.toISOString().slice(0, 10);
  }

  return {
    filename: buildLessonPdfFilename(book.title, topic.title),
    exportedAtLabel,
    bookTitle: book.title,
    author: book.author || '',
    topicTitle: topic.title,
    levelLabel,
    pageRange: topic.pageRange || '',
    masteryScore: Math.max(0, Math.min(100, Math.round(lesson.masteryScore ?? 0))),
    unlockedNext: Boolean(lesson.unlockedNext),
    pillars: [
      { label: t.pillarConcept, value: Math.round(lesson.pillars?.concept ?? 0) },
      { label: t.pillarExamples, value: Math.round(lesson.pillars?.examples ?? 0) },
      { label: t.pillarIndependent, value: Math.round(lesson.pillars?.independent ?? 0) },
      { label: t.pillarApplication, value: Math.round(lesson.pillars?.application ?? 0) },
    ],
    weakSkills: lesson.weakSkills || [],
    summary: topic.summary || book.summary || '',
    keyTerms: topic.keyTerms || [],
    formulas: topic.formulas || [],
    examples: topic.examples || [],
    excerpt: topic.excerpt || '',
    notes: notes.filter((n) => n.topicId === topic.topicId),
    messages: lesson.messages || [],
  };
}

interface CachedFonts {
  regularBase64: string;
  boldBase64: string;
  monoBase64: string;
}

let fontCachePromise: Promise<CachedFonts | null> | null = null;

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

async function fetchFontBase64(url: string): Promise<string> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Font fetch failed (${res.status})`);
  }
  const buf = await res.arrayBuffer();
  return arrayBufferToBase64(buf);
}

async function loadUnicodeFonts(): Promise<CachedFonts | null> {
  if (!fontCachePromise) {
    fontCachePromise = (async () => {
      try {
        const [{ default: regularUrl }, { default: boldUrl }, { default: monoUrl }] =
          await Promise.all([
            import('dejavu-fonts-ttf/ttf/DejaVuSans.ttf?url'),
            import('dejavu-fonts-ttf/ttf/DejaVuSans-Bold.ttf?url'),
            import('dejavu-fonts-ttf/ttf/DejaVuSansMono.ttf?url'),
          ]);

        const [regularBase64, boldBase64, monoBase64] = await Promise.all([
          fetchFontBase64(regularUrl),
          fetchFontBase64(boldUrl),
          fetchFontBase64(monoUrl),
        ]);
        return { regularBase64, boldBase64, monoBase64 };
      } catch {
        return null;
      }
    })();
  }
  return fontCachePromise;
}

export async function exportLessonToPdf(input: LessonPdfExportInput): Promise<string> {
  const [{ jsPDF }, fonts] = await Promise.all([
    import('jspdf'),
    loadUnicodeFonts(),
  ]);

  const data = buildLessonExportData(input);
  const { t } = input;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const sansFont = fonts ? 'DejaVuSans' : 'helvetica';
  const monoFont = fonts ? 'DejaVuSansMono' : 'courier';

  if (fonts) {
    doc.addFileToVFS('DejaVuSans.ttf', fonts.regularBase64);
    doc.addFont('DejaVuSans.ttf', 'DejaVuSans', 'normal');
    doc.addFileToVFS('DejaVuSans-Bold.ttf', fonts.boldBase64);
    doc.addFont('DejaVuSans-Bold.ttf', 'DejaVuSans', 'bold');
    doc.addFileToVFS('DejaVuSansMono.ttf', fonts.monoBase64);
    doc.addFont('DejaVuSansMono.ttf', 'DejaVuSansMono', 'normal');
  }

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 16;
  const contentWidth = pageWidth - marginX * 2;
  const bottomLimit = pageHeight - 18;
  let y = 18;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > bottomLimit) {
      doc.addPage();
      y = 18;
    }
  };

  const writeWrappedText = (
    text: string,
    options: {
      fontSize?: number;
      fontStyle?: 'normal' | 'bold';
      fontFamily?: string;
      color?: [number, number, number];
      indent?: number;
      lineHeightFactor?: number;
      gapAfter?: number;
    } = {}
  ) => {
    const clean = text.trim();
    if (!clean) return;
    const fontSize = options.fontSize ?? 10;
    const fontStyle = options.fontStyle ?? 'normal';
    const fontFamily = options.fontFamily ?? sansFont;
    const color = options.color ?? [24, 24, 27];
    const indent = options.indent ?? 0;
    const lineHeight = fontSize * 0.35278 * (options.lineHeightFactor ?? 1.45);

    doc.setFont(fontFamily, fontStyle);
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);

    const paragraphs = clean.split(/\r?\n/);
    for (const para of paragraphs) {
      if (!para.trim()) {
        y += lineHeight * 0.55;
        continue;
      }
      const lines = doc.splitTextToSize(para, contentWidth - indent) as string[];
      for (const line of lines) {
        ensureSpace(lineHeight + 1);
        doc.text(line, marginX + indent, y);
        y += lineHeight;
      }
    }
    if (options.gapAfter) {
      y += options.gapAfter;
    }
  };

  const writeSectionHeading = (title: string) => {
    ensureSpace(14);
    y += 3;
    doc.setDrawColor(228, 228, 231);
    doc.setLineWidth(0.3);
    doc.line(marginX, y, pageWidth - marginX, y);
    y += 5.5;
    writeWrappedText(title, {
      fontSize: 12,
      fontStyle: 'bold',
      color: [24, 24, 27],
      gapAfter: 2,
    });
  };

  const writeBulletList = (
    items: string[],
    options: { mono?: boolean; color?: [number, number, number] } = {}
  ) => {
    for (const item of items) {
      const clean = item.trim();
      if (!clean) continue;
      ensureSpace(7);
      doc.setFont(options.mono ? monoFont : sansFont, 'normal');
      doc.setFontSize(options.mono ? 9 : 10);
      const color = options.color ?? [39, 39, 42];
      doc.setTextColor(color[0], color[1], color[2]);
      doc.text('•', marginX + 1.5, y);
      writeWrappedText(clean, {
        fontSize: options.mono ? 9 : 10,
        fontFamily: options.mono ? monoFont : sansFont,
        color,
        indent: 5.5,
        gapAfter: 1.2,
      });
    }
  };

  // --- Header Banner ---
  doc.setFillColor(37, 99, 235);
  doc.rect(marginX, y - 4, 3, 24, 'F');

  doc.setFont(sansFont, 'bold');
  doc.setFontSize(9);
  doc.setTextColor(37, 99, 235);
  doc.text(`USTOZ AI  ·  ${t.pdfExportedAtLabel.toUpperCase()}`, marginX + 6, y);

  doc.setFont(sansFont, 'normal');
  doc.setFontSize(9);
  doc.setTextColor(113, 113, 122);
  doc.text(data.exportedAtLabel, pageWidth - marginX, y, { align: 'right' });
  y += 6;

  doc.setFont(sansFont, 'bold');
  doc.setFontSize(15);
  doc.setTextColor(9, 9, 11);
  const titleLines = doc.splitTextToSize(data.topicTitle, contentWidth - 6) as string[];
  for (const line of titleLines) {
    doc.text(line, marginX + 6, y);
    y += 6.2;
  }

  const metaParts = [data.bookTitle];
  if (data.author) metaParts.push(data.author);
  metaParts.push(data.levelLabel);
  if (data.pageRange) metaParts.push(data.pageRange);
  writeWrappedText(metaParts.join('  ·  '), {
    fontSize: 9,
    color: [82, 82, 91],
    indent: 6,
    gapAfter: 4,
  });

  // --- Mastery Snapshot Box ---
  ensureSpace(26);
  const boxTop = y;
  doc.setFillColor(244, 244, 245);
  doc.setDrawColor(228, 228, 231);
  doc.roundedRect(marginX, boxTop, contentWidth, 22, 2.5, 2.5, 'FD');

  doc.setFont(sansFont, 'bold');
  doc.setFontSize(10);
  doc.setTextColor(24, 24, 27);
  doc.text(t.masteryTitle, marginX + 4, boxTop + 6.5);

  doc.setFont(sansFont, 'bold');
  doc.setFontSize(12);
  if (data.masteryScore >= 95) {
    doc.setTextColor(5, 150, 105);
  } else {
    doc.setTextColor(37, 99, 235);
  }
  doc.text(`${data.masteryScore}%`, pageWidth - marginX - 4, boxTop + 6.5, { align: 'right' });

  // Progress bar
  const barWidth = contentWidth - 8;
  doc.setFillColor(212, 212, 216);
  doc.roundedRect(marginX + 4, boxTop + 9.5, barWidth, 2.2, 1, 1, 'F');
  const fillWidth = Math.max(2, (barWidth * data.masteryScore) / 100);
  if (data.masteryScore >= 95) {
    doc.setFillColor(16, 185, 129);
  } else {
    doc.setFillColor(37, 99, 235);
  }
  doc.roundedRect(marginX + 4, boxTop + 9.5, fillWidth, 2.2, 1, 1, 'F');

  const pillarLine = data.pillars.map((p) => `${p.label}: ${p.value}%`).join('   |   ');
  doc.setFont(sansFont, 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(82, 82, 91);
  doc.text(pillarLine, marginX + 4, boxTop + 17.5);

  y = boxTop + 26;

  if (data.weakSkills.length > 0) {
    writeWrappedText(`${t.weakSkillsTitle}:`, {
      fontSize: 9.5,
      fontStyle: 'bold',
      color: [180, 83, 9],
      gapAfter: 1,
    });
    writeBulletList(data.weakSkills, { color: [120, 53, 15] });
  }

  // --- Topic Summary & Reference ---
  writeSectionHeading(t.pdfTopicSummaryTitle);
  if (data.summary) {
    writeWrappedText(data.summary, { fontSize: 10, gapAfter: 3 });
  }

  if (data.keyTerms.length > 0) {
    writeWrappedText(`${t.pdfKeyTermsTitle}:`, {
      fontSize: 9.5,
      fontStyle: 'bold',
      color: [63, 63, 70],
      gapAfter: 1,
    });
    writeWrappedText(data.keyTerms.join('  ·  '), {
      fontSize: 9.5,
      color: [39, 39, 42],
      indent: 2,
      gapAfter: 3,
    });
  }

  if (data.formulas.length > 0) {
    writeWrappedText(`${t.noteFormulas}:`, {
      fontSize: 9.5,
      fontStyle: 'bold',
      color: [63, 63, 70],
      gapAfter: 1,
    });
    writeBulletList(data.formulas, { mono: true, color: [24, 24, 27] });
    y += 1.5;
  }

  if (data.examples.length > 0) {
    writeWrappedText(`${t.noteExamples}:`, {
      fontSize: 9.5,
      fontStyle: 'bold',
      color: [63, 63, 70],
      gapAfter: 1,
    });
    writeBulletList(data.examples);
    y += 1.5;
  }

  if (data.excerpt) {
    writeWrappedText(data.excerpt, {
      fontSize: 9.5,
      color: [63, 63, 70],
      indent: 2,
      gapAfter: 3,
    });
  }

  // --- Saved Lesson Notes ---
  writeSectionHeading(`${t.pdfSavedNotesTitle} (${data.notes.length})`);
  if (data.notes.length === 0) {
    writeWrappedText(t.noNotesYet, {
      fontSize: 9.5,
      color: [113, 113, 122],
      gapAfter: 3,
    });
  } else {
    data.notes.forEach((note, index) => {
      ensureSpace(16);
      writeWrappedText(
        `${index + 1}. ${note.topicTitle}  (${note.masteryAtSave}%)`,
        {
          fontSize: 10.5,
          fontStyle: 'bold',
          color: [37, 99, 235],
          gapAfter: 2,
        }
      );

      if (note.keyConcepts?.length > 0) {
        writeWrappedText(t.noteConcepts, {
          fontSize: 9.2,
          fontStyle: 'bold',
          color: [63, 63, 70],
          gapAfter: 1,
        });
        writeBulletList(note.keyConcepts);
      }

      if (note.definitions?.length > 0) {
        writeWrappedText(t.noteDefinitions, {
          fontSize: 9.2,
          fontStyle: 'bold',
          color: [63, 63, 70],
          gapAfter: 1,
        });
        writeBulletList(note.definitions);
      }

      if (note.formulas?.length > 0) {
        writeWrappedText(t.noteFormulas, {
          fontSize: 9.2,
          fontStyle: 'bold',
          color: [63, 63, 70],
          gapAfter: 1,
        });
        writeBulletList(note.formulas, { mono: true });
      }

      if (note.examples?.length > 0) {
        writeWrappedText(t.noteExamples, {
          fontSize: 9.2,
          fontStyle: 'bold',
          color: [63, 63, 70],
          gapAfter: 1,
        });
        writeBulletList(note.examples);
      }

      if (note.commonMistakes?.length > 0) {
        writeWrappedText(t.noteMistakes, {
          fontSize: 9.2,
          fontStyle: 'bold',
          color: [180, 83, 9],
          gapAfter: 1,
        });
        writeBulletList(note.commonMistakes, { color: [120, 53, 15] });
      }

      if (note.recap) {
        writeWrappedText(`${t.noteRecap}:`, {
          fontSize: 9.2,
          fontStyle: 'bold',
          color: [63, 63, 70],
          gapAfter: 1,
        });
        writeWrappedText(note.recap, {
          fontSize: 9.5,
          color: [24, 24, 27],
          indent: 3,
          gapAfter: 3,
        });
      }
      y += 2;
    });
  }

  // --- Lesson Discussion Transcript ---
  if (data.messages.length > 0) {
    writeSectionHeading(t.pdfDiscussionTitle);
    for (const msg of data.messages) {
      ensureSpace(10);
      const speaker = msg.role === 'student' ? t.pdfStudentLabel : t.pdfTutorLabel;
      writeWrappedText(`${speaker}:`, {
        fontSize: 9.2,
        fontStyle: 'bold',
        color: msg.role === 'student' ? [24, 24, 27] : [37, 99, 235],
        gapAfter: 0.8,
      });
      writeWrappedText(msg.text, {
        fontSize: 9.5,
        color: [39, 39, 42],
        indent: 3,
        gapAfter: 2.5,
      });
    }
  }

  // --- Page Numbers Footer ---
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setDrawColor(228, 228, 231);
    doc.setLineWidth(0.25);
    doc.line(marginX, pageHeight - 12, pageWidth - marginX, pageHeight - 12);

    doc.setFont(sansFont, 'normal');
    doc.setFontSize(8);
    doc.setTextColor(113, 113, 122);
    doc.text(`Ustoz AI · ${data.topicTitle.slice(0, 60)}`, marginX, pageHeight - 7.5);
    doc.text(`${t.pdfPageLabel} ${p} / ${totalPages}`, pageWidth - marginX, pageHeight - 7.5, {
      align: 'right',
    });
  }

  doc.save(data.filename);
  return data.filename;
}
