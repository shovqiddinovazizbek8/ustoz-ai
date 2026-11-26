import type { BookRecord, LessonNote, LessonSession } from '../types';

export const SAMPLE_BOOK: BookRecord = {
  bookId: 'sample_physics_101',
  ownerId: 'preview',
  title: 'Classical Mechanics & Kinematics (Sample Textbook)',
  author: 'Ustoz Academic Press',
  language: 'English',
  inferredLevel: 'lyceum',
  fileName: 'classical-mechanics-sample.pdf',
  mimeType: 'application/pdf',
  fileSize: 420000,
  storagePath: '',
  downloadUrl: '',
  processingStatus: 'ready',
  summary:
    'Introductory lyceum physics covering uniform acceleration, Newton’s laws of motion, work-energy conservation, and momentum.',
  pageCount: 24,
  extractedText:
    'Chapter 1: Kinematics. Uniformly accelerated linear motion is described by v = v0 + at and s = v0*t + (1/2)at^2. Chapter 2: Newton Laws. Net force equals mass times acceleration: F = ma.',
  lastTopicId: 'topic_kinematics_1',
  masteryAverage: 45,
  chapters: [
    {
      chapterId: 'ch_1',
      title: 'Chapter 1: Kinematics of Linear Motion',
      topics: [
        {
          topicId: 'topic_kinematics_1',
          title: '1.1 Uniformly Accelerated Motion',
          summary: 'Velocity-time relation, displacement under constant acceleration, and kinematic equations.',
          excerpt:
            'In uniformly accelerated motion along a straight line, acceleration a = (v - v0) / t remains constant. Velocity changes linearly: v = v0 + a*t. Displacement is s = v0*t + 0.5*a*t^2. Eliminating time yields v^2 - v0^2 = 2*a*s. Example: A car starts from rest (v0 = 0) with a = 2 m/s^2 for t = 5 s -> v = 10 m/s, s = 25 m.',
          keyTerms: ['Velocity (v)', 'Acceleration (a)', 'Displacement (s)', 'Initial velocity (v0)'],
          formulas: ['v = v0 + a·t', 's = v0·t + ½·a·t²', 'v² − v0² = 2·a·s'],
          examples: ['Car from rest at a = 2 m/s² for 5 s covers 25 m and reaches 10 m/s.'],
          pageRange: 'pp. 4–10',
        },
        {
          topicId: 'topic_kinematics_2',
          title: '1.2 Free Fall & Vertical Projection',
          summary: 'Motion under uniform gravitational acceleration g ≈ 9.8 m/s².',
          excerpt:
            'Free fall near Earth’s surface is uniformly accelerated motion with a = g ≈ 9.8 m/s² downward. For an object dropped from rest, h = 0.5*g*t^2 and v = g*t. When thrown upward with v0, peak height is H = v0^2 / (2g).',
          keyTerms: ['Gravitational acceleration (g)', 'Peak height (H)', 'Free fall'],
          formulas: ['h = ½·g·t²', 'H = v0² / (2g)'],
          examples: ['Stone dropped for 2 s falls h = 0.5 × 9.8 × 4 = 19.6 m.'],
          pageRange: 'pp. 11–16',
        },
      ],
    },
    {
      chapterId: 'ch_2',
      title: 'Chapter 2: Dynamics & Newton’s Laws',
      topics: [
        {
          topicId: 'topic_dynamics_1',
          title: '2.1 Newton’s Second Law',
          summary: 'Relationship between net force, inertial mass, and acceleration.',
          excerpt:
            'The acceleration of an object is directly proportional to the net external force acting on it and inversely proportional to its mass: F_net = m·a (measured in Newtons, 1 N = 1 kg·m/s²).',
          keyTerms: ['Net Force (F)', 'Inertial Mass (m)', 'Newton (N)'],
          formulas: ['F_net = m·a'],
          examples: ['A 4 kg block pushed with 12 N net force accelerates at 3 m/s².'],
          pageRange: 'pp. 17–24',
        },
      ],
    },
  ],
};

function daysAgoIso(daysAgo: number, hour = 16): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, 15, 0, 0);
  return d.toISOString();
}

export const SAMPLE_LESSONS: Record<string, LessonSession> = {
  topic_kinematics_1: {
    lessonId: 'preview_sample_kinematics_1',
    ownerId: 'preview',
    bookId: SAMPLE_BOOK.bookId,
    topicId: 'topic_kinematics_1',
    topicTitle: '1.1 Uniformly Accelerated Motion',
    inferredLevel: 'lyceum',
    language: 'en',
    masteryScore: 96,
    pillars: { concept: 98, examples: 95, independent: 96, application: 95 },
    unlockedNext: true,
    weakSkills: [],
    mistakeCount: 1,
    avoidanceCount: 0,
    personaState: 'focused_diagnostic',
    updatedAt: daysAgoIso(2, 18),
    messages: [
      {
        id: 'm1',
        role: 'tutor',
        text: 'Welcome to 1.1 Uniformly Accelerated Motion. Constant acceleration means velocity changes steadily: v = v0 + a·t, and s = v0·t + ½·a·t².',
        timestamp: daysAgoIso(4, 15),
        personaState: 'early_patient',
      },
      {
        id: 'm2',
        role: 'student',
        text: 'For v0 = 4 m/s, a = 2 m/s², t = 3 s: v = 10 m/s and s = 21 m.',
        timestamp: daysAgoIso(4, 16),
      },
      {
        id: 'm3',
        role: 'student',
        text: 'Using v² - v0² = 2as: (100 - 16)/(2*2) = 21 m, matches!',
        timestamp: daysAgoIso(2, 18),
      },
    ],
  },
  topic_kinematics_2: {
    lessonId: 'preview_sample_kinematics_2',
    ownerId: 'preview',
    bookId: SAMPLE_BOOK.bookId,
    topicId: 'topic_kinematics_2',
    topicTitle: '1.2 Free Fall & Vertical Projection',
    inferredLevel: 'lyceum',
    language: 'en',
    masteryScore: 72,
    pillars: { concept: 82, examples: 74, independent: 68, application: 64 },
    unlockedNext: false,
    weakSkills: ['Peak height equation H = v0² / (2g)'],
    mistakeCount: 1,
    avoidanceCount: 0,
    personaState: 'focused_diagnostic',
    updatedAt: daysAgoIso(1, 17),
    messages: [
      {
        id: 'm4',
        role: 'tutor',
        text: 'In free fall near Earth, acceleration is g ≈ 9.8 m/s² downward. How long does a stone dropped from rest take to fall 19.6 m?',
        timestamp: daysAgoIso(1, 16),
        personaState: 'focused_diagnostic',
      },
      {
        id: 'm5',
        role: 'student',
        text: 'h = 0.5 * 9.8 * t² = 19.6 so t² = 4 and t = 2 seconds.',
        timestamp: daysAgoIso(1, 17),
      },
    ],
  },
};

export const SAMPLE_NOTES: LessonNote[] = [
  {
    noteId: 'sample_note_1',
    ownerId: 'preview',
    bookId: SAMPLE_BOOK.bookId,
    bookTitle: SAMPLE_BOOK.title,
    topicId: 'topic_kinematics_1',
    topicTitle: '1.1 Uniformly Accelerated Motion',
    language: 'en',
    keyConcepts: [
      'Acceleration measures the rate of change of velocity per unit time.',
      'Displacement combines initial-velocity drift (v0·t) and acceleration gain (½·a·t²).',
    ],
    definitions: ['Uniformly accelerated motion: rectilinear motion with constant acceleration vector a.'],
    formulas: ['v = v0 + a·t', 's = v0·t + ½·a·t²', 'v² − v0² = 2·a·s'],
    examples: ['Starting from rest with a = 2 m/s² for 5 s gives v = 10 m/s and s = 25 m.'],
    commonMistakes: ['Forgetting the ½ factor in s = v0·t + ½·a·t².'],
    recap: 'Master these three equations and always list given variables before substituting.',
    masteryAtSave: 45,
  },
];
