import { Lab } from './conversions';
import { deltaE00 } from './delta-e';

export const TAU = 10; // how fast the score drops with the distance
export const MAX_DISTANCE = 15; // farther than this is not a match

export interface Candidate<T> {
  item: T;
  lab: Lab;
}

export interface Match<T> {
  slots: (T | null)[]; // one for each target color, null if missing
  score: number; // mean of the slot scores, in [0, 1]
}

export function similarity(distance: number, tau = TAU): number {
  return Math.exp(-((distance / tau) ** 2));
}

// Best assignment of distinct candidates to the target colors
export function match<T>(
  targets: Lab[],
  candidates: Candidate<T>[],
  { tau = TAU, maxDistance = MAX_DISTANCE } = {},
): Match<T> {
  const n = targets.length;

  // The best n candidates of each color are enough to find an optimal assignment
  const options = targets.map((target) =>
    candidates
      .map((candidate) => ({ candidate, distance: deltaE00(target, candidate.lab) }))
      .filter((o) => o.distance <= maxDistance)
      .sort((x, y) => x.distance - y.distance)
      .slice(0, n)
      .map((o) => ({ candidate: o.candidate, score: similarity(o.distance, tau) })),
  );

  let best: { slots: (T | null)[]; total: number } = { slots: targets.map(() => null), total: 0 };
  const used = new Set<Candidate<T>>();
  const slots: (T | null)[] = [];

  // Exhaustive search: at most (n + 1)^n cases, with n <= 4
  const search = (i: number, total: number) => {
    if (i === n) {
      if (total > best.total) best = { slots: [...slots], total };
      return;
    }
    for (const { candidate, score } of options[i]) {
      if (used.has(candidate)) continue;
      used.add(candidate);
      slots[i] = candidate.item;
      search(i + 1, total + score);
      used.delete(candidate);
    }
    slots[i] = null; // leave this color empty
    search(i + 1, total);
  };
  search(0, 0);

  return { slots: best.slots, score: best.total / n };
}