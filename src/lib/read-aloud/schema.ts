import type { ReadAloudAttempt, ReadAloudPassage } from './types';

function isFiniteScore(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 100;
}

export function assertReadAloudPassage(value: unknown): asserts value is ReadAloudPassage {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('Invalid readAloudPassage record');
  }
  const v = value as Record<string, unknown>;
  if (typeof v.id !== 'string' || !v.id || v.id.length > 200) {
    throw new Error('Invalid readAloudPassage id');
  }
  if (typeof v.title !== 'string' || v.title.length > 300) {
    throw new Error('Invalid readAloudPassage title');
  }
  if (!Array.isArray(v.paragraphs) || v.paragraphs.length === 0 || v.paragraphs.length > 100) {
    throw new Error('Invalid readAloudPassage paragraphs');
  }
  if (v.paragraphs.some((p) => typeof p !== 'string' || p.length > 15000)) {
    throw new Error('Invalid readAloudPassage paragraph item');
  }
  if (v.bestOverallScore !== null && v.bestOverallScore !== undefined && !isFiniteScore(v.bestOverallScore)) {
    throw new Error('Invalid readAloudPassage bestOverallScore');
  }
  if (!Number.isFinite(v.createdAt) || !Number.isFinite(v.updatedAt)) {
    throw new Error('Invalid readAloudPassage timestamps');
  }
}

export function assertReadAloudAttempt(value: unknown): asserts value is ReadAloudAttempt {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('Invalid readAloudAttempt record');
  }
  const v = value as Record<string, unknown>;
  if (typeof v.id !== 'string' || !v.id || typeof v.passageId !== 'string' || !v.passageId) {
    throw new Error('Invalid readAloudAttempt identity');
  }
  if (!['A', 'B', 'C'].includes(String(v.engineUsed))) {
    throw new Error('Invalid readAloudAttempt engineUsed');
  }
  if (typeof v.linkingEnabled !== 'boolean' || !isFiniteScore(v.overallScore)) {
    throw new Error('Invalid readAloudAttempt score');
  }
  if (!v.criteriaScores || typeof v.criteriaScores !== 'object') {
    throw new Error('Invalid readAloudAttempt criteriaScores');
  }
  if (!Number.isFinite(v.createdAt)) {
    throw new Error('Invalid readAloudAttempt createdAt');
  }
}
