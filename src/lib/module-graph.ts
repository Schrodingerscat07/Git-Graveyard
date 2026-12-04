export type ModuleNode = { path: string; imports: string[]; unresolved: number };
export type ModuleGraph = { nodes: ModuleNode[]; partial: boolean };
const extensions = ['.ts', '.tsx', '.js', '.jsx', '.mts', '.cts', '.mjs', '.cjs'];

export function resolveModule(from: string, specifier: string, paths: ReadonlySet<string>): string | undefined {
  if (!/^\.\.?\//.test(specifier)) return undefined;
  const path = from.split('/').slice(0, -1);
  for (const segment of specifier.split('/')) {
    if (segment === '' || segment === '.') continue;
    if (segment === '..') {
      if (!path.length) return undefined;
      path.pop();
    } else path.push(segment);
  }
  const target = path.join('/');
  return [target, ...extensions.map(ext => target + ext), ...extensions.map(ext => target + '/index' + ext)]
    .find(candidate => paths.has(candidate));
}

export function reverseReach(nodes: ModuleNode[], path: string) {
  const reached = new Set<string>([path]);
  const reverse = new Map<string, string[]>();
  for (const node of nodes) for (const imported of node.imports) {
    const dependents = reverse.get(imported) ?? [];
    dependents.push(node.path);
    reverse.set(imported, dependents);
  }
  for (const current of reached) for (const next of reverse.get(current) ?? []) reached.add(next);
  return [...reached].slice(1);
}

