import { EstateProp } from './estate-prop';
import type { RepoSession } from '@/lib/repository';
import type { RoomId } from '@/lib/rooms';

const paths: Record<RoomId, string> = {
  hall: 'Start at the issue index or follow a corridor to investigate a specific type of repository evidence.',
  graveyard: 'The branch survey uses activity dates. Coffins represent recorded file removals when the commit evidence is available.',
  dungeon: 'Cells represent open pull requests. Select a cell to read its activity, reviews, checks, and merge status.',
  basement: 'A supported npm lockfile supplies exact package versions. Select a lockbox to see the advisory evidence available for that version.',
  library: 'Each volume represents a commit. Open a volume to read its full message, changed paths, and available diff.',
  chapel: 'The memorial plaque explains the fixture or simulated conflict. A real Git simulation uses exact source and target commits.',
  observatory: 'Select a sampled module to trace reverse dependencies. The reported reach is limited to the scanned sources.',
  'clock-tower': 'Choose a commit snapshot to compare file paths with the present. Return to the present without replacing the repository snapshot.'
};

export function EstateGuide({ room, session }: { room: RoomId; session?: RepoSession }) {
  return <>
    <EstateProp kind="guide" />
    <h2 id="dialog-title">Estate guide</h2>
    <p>{session ? (session.source === 'demo' ? 'Fictional demo' : 'Live GitHub') + ' · ' + session.repository.full_name : 'Choose a repository at the gate to reveal live evidence.'}</p>
    <p>{paths[room]}</p>
    {session && session.source !== 'demo' && <a href={session.repository.html_url} target="_blank" rel="noreferrer">Open source repository on GitHub</a>}
  </>;
}

