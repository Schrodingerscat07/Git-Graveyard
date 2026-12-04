export const exposureRequired = 3;

export function advanceExposure(previous: number, delta: number, illuminated: boolean) {
  return illuminated ? Math.min(exposureRequired, previous + Math.max(0, delta)) : 0;
}

export function defenseStage(distance: number, exposure: number, grabbed: boolean) {
  if (exposure >= exposureRequired) return 'repelled';
  if (grabbed || distance < 1.05) return 'grabbed';
  return 'approaching';
}
