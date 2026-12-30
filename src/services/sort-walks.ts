
// The parts of a walk we need for sorting
type SortableWalk = { grade: number; longestMinutes: number };

export type Choice = "easiest" | "shortest";

export function sortWalks<T extends SortableWalk>(walks: T[], choice: Choice): T[] {
  const copy = [...walks];

  if (choice === "shortest") {
    return copy.sort((a, b) => a.longestMinutes - b.longestMinutes);
  }

  // Easiest: lowest grade first. If two grades match, the shorter walk goes first.
  return copy.sort((a, b) => a.grade - b.grade || a.longestMinutes - b.longestMinutes);
}
