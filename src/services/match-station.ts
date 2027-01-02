import { onlyLetters } from "./pick-station";

// What we found when we compared the visitor's typing with our list of stations
export type Match =
  | { kind: "one"; name: string } // one station is clearly what they meant
  | { kind: "several"; names: string[] } // it could be more than one, so ask them
  | { kind: "none" }; // nothing is close

// Counts the small mistakes between two words: a missing, extra, wrong or swapped letter.
// "paramatta" and "parramatta" have 1 mistake, because one letter is missing.
export function countMistakes(a: string, b: string): number {
  // table[i][j] is the number of mistakes between the first i letters of a and the first j letters of b
  const table = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const wrongLetter = a[i - 1] === b[j - 1] ? 0 : 1;
      table[i][j] = Math.min(
        table[i - 1][j] + 1, // an extra letter
        table[i][j - 1] + 1, // a missing letter
        table[i - 1][j - 1] + wrongLetter, // a wrong letter, or no mistake
      );
      const swapped = i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1];
      if (swapped) table[i][j] = Math.min(table[i][j], table[i - 2][j - 2] + 1);
    }
  }
  return table[a.length][b.length];
}

// Longer names can have more mistakes and still be obvious
function mistakesAllowed(letters: number): number {
  if (letters < 4) return 0;
  if (letters < 7) return 1;
  if (letters < 12) return 2;
  return 3;
}

function oneOrSeveral(names: string[]): Match {
  return names.length === 1 ? { kind: "one", name: names[0] } : { kind: "several", names: names.slice(0, 5) };
}

// Works out which station the visitor meant
export function matchStation(typed: string, stationNames: string[]): Match {
  const wanted = onlyLetters(typed);

  // 1. Typed correctly, ignoring capitals, spaces and hyphens
  const exact = stationNames.find((name) => onlyLetters(name) === wanted);
  if (exact) return { kind: "one", name: exact };

  // 2. Typed only part of the name, such as "parra"
  if (wanted.length >= 3) {
    const partial = stationNames.filter((name) => onlyLetters(name).includes(wanted));
    if (partial.length > 0) return oneOrSeveral(partial);
  }

  // 3. Made a small spelling mistake, so keep the station or stations with the fewest mistakes
  const allowed = mistakesAllowed(wanted.length);
  const close = stationNames
    .map((name) => ({ name, mistakes: countMistakes(wanted, onlyLetters(name)) }))
    .filter((station) => station.mistakes <= allowed);
  if (close.length === 0) return { kind: "none" };

  const fewest = Math.min(...close.map((station) => station.mistakes));
  return oneOrSeveral(close.filter((station) => station.mistakes === fewest).map((station) => station.name));
}