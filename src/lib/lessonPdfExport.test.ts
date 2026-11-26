import test from 'node:test';
import assert from 'node:assert/strict';
import { buildLessonExportData, buildLessonPdfFilename } from './lessonPdfExport';
import { getTranslations } from './i18n';
import { SAMPLE_BOOK, SAMPLE_LESSONS, SAMPLE_NOTES } from './sampleBook';

test('buildLessonPdfFilename produces clean lowercase pdf filename across scripts', () => {
  assert.equal(
    buildLessonPdfFilename('Algebra (7-sinf)', '1.1 Qisqa ko‘paytirish formulalari'),
    'algebra-7-sinf-1-1-qisqa-ko-paytirish-formulalari.pdf'
  );
  assert.equal(
    buildLessonPdfFilename('Физика', '1.1 Закон Ома'),
    'физика-1-1-закон-ома.pdf'
  );
  assert.equal(buildLessonPdfFilename('   ', '   '), 'ustoz-lesson-notes.pdf');
});

test('buildLessonExportData packages summary, pillars, matching topic notes, and messages', () => {
  const t = getTranslations('en');
  const topic = SAMPLE_BOOK.chapters[0].topics[0];
  const lesson = SAMPLE_LESSONS[topic.topicId];

  const data = buildLessonExportData(
    {
      book: SAMPLE_BOOK,
      topic,
      lesson,
      notes: SAMPLE_NOTES,
      practiceLevel: 'lyceum',
      language: 'en',
      t,
    },
    new Date('2026-11-26T10:00:00Z')
  );

  assert.equal(data.topicTitle, topic.title);
  assert.equal(data.bookTitle, SAMPLE_BOOK.title);
  assert.equal(data.masteryScore, 96);
  assert.equal(data.pillars.length, 4);
  assert.equal(data.notes.length, 1);
  assert.equal(data.notes[0].topicId, topic.topicId);
  assert.equal(data.messages.length, lesson.messages.length);
  assert.ok(data.formulas.length > 0);
});
