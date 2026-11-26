import assert from 'node:assert/strict';
import test from 'node:test';
import { normalizeSearchText, searchBooks } from './bookSearch';
import {
  SCHOOL_TEXTBOOKS,
  getSchoolBookGrade,
  getSchoolBookSubject,
  isPersonalUploadedBook,
} from './schoolTextbooks';

test('normalizeSearchText maps Uzbek Cyrillic, apostrophes, and Latin equivalently', () => {
  assert.equal(normalizeSearchText('Ўзбек тили (7-синф)'), 'ozbek tili 7 sinf');
  assert.equal(normalizeSearchText("O'zbek tili (7-sinf)"), 'ozbek tili 7 sinf');
  assert.equal(normalizeSearchText('Физика: Кинематика'), 'fizika kinematika');
});

test('searchBooks finds Uzbek Latin textbooks using Uzbek Cyrillic and multi-token topic queries', () => {
  const cyrillicResults = searchBooks({
    books: SCHOOL_TEXTBOOKS,
    query: 'алгебра 7',
    gradeFilter: 'all',
    subjectFilter: 'all',
    getGrade: getSchoolBookGrade,
    getSubject: getSchoolBookSubject,
    isPersonal: isPersonalUploadedBook,
  });

  assert.ok(cyrillicResults.length >= 1);
  assert.equal(cyrillicResults[0].book.bookId, 'school_g7_algebra');

  const topicResults = searchBooks({
    books: SCHOOL_TEXTBOOKS,
    query: 'kvadrat tenglama',
    gradeFilter: 'all',
    subjectFilter: 'all',
    getGrade: getSchoolBookGrade,
    getSubject: getSchoolBookSubject,
    isPersonal: isPersonalUploadedBook,
  });

  assert.ok(topicResults.length >= 1);
  assert.ok(
    topicResults.some((r) => r.matchedTopics.length > 0),
    'Should include matchedTopics snippets for topic matches'
  );
});
