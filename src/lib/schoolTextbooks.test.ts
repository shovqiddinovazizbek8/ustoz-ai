import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SCHOOL_SUBJECTS,
  SCHOOL_TEXTBOOKS,
  getSchoolBookGrade,
  getSchoolBookSubject,
  isPersonalUploadedBook,
  isSchoolCatalogBook,
  mergeBooksWithSchoolCatalog,
  resolveUserSchoolBookId,
} from './schoolTextbooks';

test('school textbooks cover all grades 1-11 and core Uzbekistan curriculum subjects', () => {
  const grades = new Set(SCHOOL_TEXTBOOKS.map((b) => getSchoolBookGrade(b.bookId)));
  for (let g = 1; g <= 11; g += 1) {
    assert.equal(grades.has(g), true, `Missing grade ${g}`);
  }
  assert.ok(SCHOOL_TEXTBOOKS.length >= 90);
  assert.ok(SCHOOL_SUBJECTS.includes('Matematika'));
  assert.ok(SCHOOL_SUBJECTS.includes('Algebra'));
  assert.ok(SCHOOL_SUBJECTS.includes('Fizika'));
  assert.ok(SCHOOL_SUBJECTS.includes('Ona tili'));
  assert.ok(SCHOOL_SUBJECTS.includes('Ingliz tili'));
});

test('mergeBooksWithSchoolCatalog preserves user progress without duplicating catalog books', () => {
  const uid = 'user1234567890';
  const catalogId = 'school_g7_algebra';
  const userScopedId = resolveUserSchoolBookId(uid, catalogId);
  const customUserProgress = {
    ...SCHOOL_TEXTBOOKS.find((b) => b.bookId === catalogId)!,
    bookId: userScopedId,
    ownerId: uid,
    masteryAverage: 96,
  };

  const merged = mergeBooksWithSchoolCatalog([customUserProgress], uid);
  const matches = merged.filter((b) => b.bookId === userScopedId);
  assert.equal(matches.length, 1);
  assert.equal(matches[0].masteryAverage, 96);
  assert.equal(merged.length, SCHOOL_TEXTBOOKS.length);
  assert.equal(getSchoolBookSubject(userScopedId), 'Algebra');
  assert.equal(isSchoolCatalogBook(customUserProgress), true);
  assert.equal(isPersonalUploadedBook(customUserProgress), false);

  const personalBook = {
    ...customUserProgress,
    bookId: `book_${uid.slice(0, 8)}_1700000000`,
    title: 'My Custom Physics Notes',
  };
  assert.equal(isPersonalUploadedBook(personalBook), true);
  assert.equal(isSchoolCatalogBook(personalBook), false);
});

test('every school textbook contains full multi-chapter curriculum and unique topics', () => {
  for (const book of SCHOOL_TEXTBOOKS) {
    assert.ok(
      book.chapters.length >= 3,
      `${book.bookId} should have at least 3 chapters (got ${book.chapters.length})`
    );
    const topicIds = book.chapters.flatMap((ch) => ch.topics.map((tp) => tp.topicId));
    assert.ok(
      topicIds.length >= 6,
      `${book.bookId} should have at least 6 topics (got ${topicIds.length})`
    );
    assert.equal(
      new Set(topicIds).size,
      topicIds.length,
      `${book.bookId} has duplicate topic IDs`
    );
  }

  const algebra7 = SCHOOL_TEXTBOOKS.find((b) => b.bookId === 'school_g7_algebra');
  assert.ok(algebra7);
  assert.equal(algebra7.chapters[0].topics[0].topicId, 'g7_algebra_1');
});

