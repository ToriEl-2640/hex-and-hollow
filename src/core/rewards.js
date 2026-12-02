import { roomById } from './rooms.js';

/** Stars 1..3 reduced by hint use. First hint is free. */
export function hintPenalty(hintsUsed) {
  if (hintsUsed >= 4) return 2;
  if (hintsUsed >= 2) return 1;
  return 0;
}

export function applyHintPenalty(stars, hintsUsed) {
  return Math.max(1, Math.min(3, stars) - hintPenalty(hintsUsed));
}

/** Fragments granted for a given star count in a room. */
export function fragmentsFor(roomId, stars) {
  const room = roomById(roomId);
  if (!room || !Number.isInteger(stars) || stars < 1) return 0;
  return room.baseFragments + Math.min(3, stars);
}

/** Only the improvement over the best earlier result is awarded. */
export function fragmentsAwarded(roomId, newStars, bestStars) {
  return Math.max(0, fragmentsFor(roomId, newStars) - fragmentsFor(roomId, bestStars));
}

/** Thresholds [for3, for2]: value <= for3 -> 3 stars, <= for2 -> 2 stars, otherwise 1. Lower is better. */
export function starsByThreshold(value, for3, for2) {
  if (value <= for3) return 3;
  if (value <= for2) return 2;
  return 1;
}
