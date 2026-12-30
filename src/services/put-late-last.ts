// finds the late walks and moves them down
type Startable = { latestStart: Date };

export function putLateLast<T extends Startable>(walks: T[], now: Date) {
  const checked = walks.map((walk) => ({ ...walk, tooLate: now > walk.latestStart }));
  const stillTime = checked.filter((walk) => !walk.tooLate);
  const late = checked.filter((walk) => walk.tooLate);
  return [...stillTime, ...late];
}
