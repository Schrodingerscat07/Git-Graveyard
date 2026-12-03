import type { Snapshot } from './repository';

export const demo: Snapshot = {
  source: 'demo',
  repository: {
    id: 0, full_name: 'blackwood / manor-archive', description: 'A fictional archive of the Blackwood estate.',
    default_branch: 'main', html_url: '', private: false, stargazers_count: 0, language: 'TypeScript'
  },
  records: {
    branches: { entries: [
      { key: 'main', title: 'main' }, { key: 'sealed-wing', title: 'sealed-wing', detail: 'Protected' }
    ], nextPage: null },
    commits: { entries: [
      { key: 'one', title: 'Catalogue the keys recovered from the gatehouse', detail: 'E. Blackwood' },
      { key: 'two', title: 'Restore the groundskeeper’s ledger', detail: 'M. Vale' }
    ], nextPage: null },
    contributors: { entries: [{ key: 'e', title: 'E. Blackwood', detail: '19 contributions' }, { key: 'm', title: 'M. Vale', detail: '7 contributions' }], nextPage: null },
    pulls: { entries: [{ key: '17', title: 'Recover the missing pages from the estate map', detail: '#17' }], nextPage: null },
    files: { entries: [{ key: 'archive', title: 'archive', detail: 'Directory' }, { key: 'ledger', title: 'archive/ledger.md', detail: 'File' }, { key: 'map', title: 'grounds/map.json', detail: 'File' }, { key: 'readme', title: 'README.md', detail: 'File' }], nextPage: null }
  }
};
