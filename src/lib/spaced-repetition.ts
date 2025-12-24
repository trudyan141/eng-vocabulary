// Spaced Repetition Algorithm (SM-2 variant)
import { FlashcardState, ReviewRating } from '@/types';

// Initial ease factor
const INITIAL_EASE_FACTOR = 2.5;

// Minimum ease factor
const MIN_EASE_FACTOR = 1.3;

// Interval multipliers for each rating
const INTERVAL_MULTIPLIERS = {
  0: 0, // Again - reset
  1: 0.5, // Hard - half the interval
  2: 1, // Good - keep interval
  3: 1.5, // Easy - increase interval
};

// Base intervals in minutes
const BASE_INTERVALS = {
  0: 1, // Again - 1 minute
  1: 10, // Hard - 10 minutes
  2: 24 * 60, // Good - 1 day
  3: 4 * 24 * 60, // Easy - 4 days
};

export function createFlashcardState(wordId: string): FlashcardState {
  return {
    wordId,
    easeFactor: INITIAL_EASE_FACTOR,
    interval: 0,
    repetitions: 0,
    dueDate: Date.now(),
    lastReviewDate: undefined,
  };
}

export function calculateNextReview(
  state: FlashcardState,
  rating: ReviewRating
): FlashcardState {
  const now = Date.now();
  let { easeFactor, interval, repetitions } = state;

  // Update ease factor based on rating
  // Rating 0 (Again): -0.8
  // Rating 1 (Hard): -0.14
  // Rating 2 (Good): 0
  // Rating 3 (Easy): +0.14
  const easeAdjustment = (rating - 2) * 0.14 - (rating === 0 ? 0.66 : 0);
  easeFactor = Math.max(MIN_EASE_FACTOR, easeFactor + easeAdjustment);

  if (rating === 0) {
    // Again - reset to beginning
    repetitions = 0;
    interval = BASE_INTERVALS[0];
  } else if (repetitions === 0) {
    // First review after reset or new card
    interval = BASE_INTERVALS[rating];
    repetitions = 1;
  } else if (repetitions === 1) {
    // Second review
    interval = BASE_INTERVALS[rating] * 1.5;
    repetitions = 2;
  } else {
    // Subsequent reviews
    interval = interval * easeFactor * INTERVAL_MULTIPLIERS[rating];
    repetitions += 1;
  }

  // Cap maximum interval at 365 days
  const maxInterval = 365 * 24 * 60; // in minutes
  interval = Math.min(interval, maxInterval);

  // Calculate next due date
  const dueDate = now + interval * 60 * 1000; // Convert minutes to milliseconds

  return {
    ...state,
    easeFactor,
    interval,
    repetitions,
    dueDate,
    lastReviewDate: now,
  };
}

export function getIntervalLabel(intervalMinutes: number): string {
  if (intervalMinutes < 60) {
    return `${Math.round(intervalMinutes)}m`;
  } else if (intervalMinutes < 24 * 60) {
    return `${Math.round(intervalMinutes / 60)}h`;
  } else {
    return `${Math.round(intervalMinutes / (24 * 60))}d`;
  }
}

export function getRatingLabel(rating: ReviewRating): string {
  switch (rating) {
    case 0:
      return 'Again';
    case 1:
      return 'Hard';
    case 2:
      return 'Good';
    case 3:
      return 'Easy';
  }
}

export function getNextIntervalPreview(
  state: FlashcardState,
  rating: ReviewRating
): string {
  const nextState = calculateNextReview(state, rating);
  return getIntervalLabel(nextState.interval);
}
