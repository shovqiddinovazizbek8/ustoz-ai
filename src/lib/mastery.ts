import type { AvatarExpression, MasteryPillars, PersonaState } from '../types';

export const MASTERY_UNLOCK_THRESHOLD = 95;

export function clampScore(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function clampPassingThreshold(threshold?: number | null): number {
  const num = Number(threshold);
  if (!Number.isFinite(num)) return MASTERY_UNLOCK_THRESHOLD;
  return Math.max(50, Math.min(100, Math.round(num)));
}

export function computeWeightedMastery(pillars: MasteryPillars): number {
  const weighted =
    clampScore(pillars.concept) * 0.3 +
    clampScore(pillars.examples) * 0.2 +
    clampScore(pillars.independent) * 0.25 +
    clampScore(pillars.application) * 0.25;
  return clampScore(weighted);
}

export function canUnlockNextTopic(
  masteryScore: number,
  threshold: number = MASTERY_UNLOCK_THRESHOLD
): boolean {
  return clampScore(masteryScore) >= clampPassingThreshold(threshold);
}

export function selectTutorPersonaState(
  mistakeCount: number,
  avoidanceCount: number
): PersonaState {
  if (avoidanceCount >= 2 || (mistakeCount >= 4 && avoidanceCount >= 1)) {
    return 'firm_concise';
  }
  if (mistakeCount >= 2 || avoidanceCount >= 1) {
    return 'focused_diagnostic';
  }
  return 'early_patient';
}

export function getExpressionForPersona(
  persona: PersonaState,
  masteryScore: number,
  threshold: number = MASTERY_UNLOCK_THRESHOLD
): AvatarExpression {
  if (masteryScore >= clampPassingThreshold(threshold)) return 'pleased';
  if (persona === 'firm_concise') return 'strict';
  if (persona === 'focused_diagnostic') return 'attentive';
  return 'warm';
}

const BYPASS_PATTERNS: RegExp[] = [
  /skip\s+(this\s+)?(topic|chapter|lesson)/i,
  /next\s+(topic|chapter|lesson)/i,
  /move\s+on\s+to\s+(the\s+)?next/i,
  /unlock\s+(the\s+)?next/i,
  /keyingi\s+(mavzu|bob|dars)/i,
  /o['‘’`]tib\s+ket/i,
  /tashlab\s+ket/i,
  /кейинги\s+(мавзу|боб|дарс)/i,
  /ўтиб\s+кет/i,
  /ташлаб\s+кет/i,
  /следующ(ую|ей|ий)\s+(тему|главу|урок)/i,
  /пропуст(ить|и)\s+(тему|главу|урок)/i,
  /перейд(и|ём|ем)\s+к\s+следующ/i,
];

export function detectTopicBypassAttempt(message: string): boolean {
  const trimmed = message.trim();
  if (!trimmed) return false;
  return BYPASS_PATTERNS.some((pattern) => pattern.test(trimmed));
}

export function mergeMasteryEvaluation(
  current: MasteryPillars,
  delta: Partial<MasteryPillars>,
  isBypassAttempt: boolean
): MasteryPillars {
  if (isBypassAttempt) {
    return { ...current };
  }
  return {
    concept: clampScore(delta.concept ?? current.concept),
    examples: clampScore(delta.examples ?? current.examples),
    independent: clampScore(delta.independent ?? current.independent),
    application: clampScore(delta.application ?? current.application),
  };
}
