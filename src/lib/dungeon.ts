export type Cell = {
  number: number; title: string; updatedAt: string; url?: string;
  author?: string; head: string; base: string;
};
export type CellPage = { cells: Cell[]; nextPage: number | null; partial?: boolean };

export function cellActivity(updatedAt: string, now = Date.now()) {
  const updated = Date.parse(updatedAt);
  if (!Number.isFinite(updated) || updated > now) return 'unknown';
  return now - updated >= 30 * 86400000 ? 'stale' : 'recent';
}

export const demoCells: CellPage = {
  cells: [{ number: 12, title: 'Repair the western cistern', updatedAt: '2024-10-12T18:00:00Z',
    head: 'repair-cistern', base: 'main', author: 'estate-keeper' }],
  nextPage: null
};

