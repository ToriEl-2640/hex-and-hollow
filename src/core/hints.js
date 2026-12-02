export const MAX_HINTS = 3;

export function createHints(used = 0) {
  return { used: Math.max(0, Math.min(MAX_HINTS, used | 0)) };
}

export function canUseHint(h) {
  return h.used < MAX_HINTS;
}

/** Returns { hints, level } where level is 1..3, or level 0 when exhausted. */
export function useHint(h) {
  if (!canUseHint(h)) return { hints: h, level: 0 };
  return { hints: { used: h.used + 1 }, level: h.used + 1 };
}
