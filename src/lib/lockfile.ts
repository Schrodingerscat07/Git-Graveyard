export type LockedPackage = { name: string; version: string };
export const dependencyLimit = 24;

export function lockedPackages(value: unknown) {
  if (!value || typeof value !== 'object' || !('packages' in value) ||
      !value.packages || typeof value.packages !== 'object') return null;
  const packages = new Map<string, LockedPackage>();
  let skipped = 0;
  for (const [path, entry] of Object.entries(value.packages)) {
    if (!path) continue;
    const name = /(?:^|\/)node_modules\/((?:@[\w.-]+\/)?[\w.-]+)$/.exec(path)?.[1];
    const version = entry?.version;
    if (!name || entry?.link || typeof version !== 'string' || !/^\d+\.\d+\.\d+(?:[-+][\w.+-]+)?$/.test(version)) {
      skipped++;
      continue;
    }
    packages.set(name + '@' + version, { name, version });
  }
  return { packages: [...packages.values()].slice(0, dependencyLimit), partial: skipped > 0 || packages.size > dependencyLimit };
}

