type Random = () => number;

export function encounterDelay(random: Random = Math.random) {
  return 13_000 + Math.floor(random() * 23_000);
}

export function apparitionLane(previous: number, lanes: number, random: Random = Math.random) {
  if (lanes <= 1) return 0;
  if (previous < 0 || previous >= lanes) return Math.floor(random() * lanes);
  const next = Math.floor(random() * (lanes - 1));
  return next >= previous ? next + 1 : next;
}
