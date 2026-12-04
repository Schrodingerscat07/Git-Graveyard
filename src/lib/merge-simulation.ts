import { execFile } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const shaPattern = /^[a-f\d]{40}$/i;

export type MergeResult = { status: 'clean' | 'conflicted'; files: string[] };
type GitResult = { code: number; stdout: string };

export async function simulateMerge(url: string, target: string, source: string, signal?: AbortSignal, token?: string): Promise<MergeResult> {
  if (!/^https:\/\/github\.com\/[a-z\d-]+\/[a-z\d_.-]+\.git$/i.test(url) ||
      !shaPattern.test(target) || !shaPattern.test(source)) throw new Error('Invalid repository or commit.');
  const directory = await mkdtemp(join(tmpdir(), 'gitgraveyard-merge-'));
  const headers = token ? { GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'http.https://github.com/.extraheader',
    GIT_CONFIG_VALUE_0: 'Authorization: Basic ' + Buffer.from('x-access-token:' + token).toString('base64') } : {};
  function git(args: string[], network = false): Promise<GitResult> {
    return new Promise((resolve, reject) => {
      execFile('git', [
        '-c', 'core.hooksPath=' + join(directory, 'disabled-hooks'), '-c', 'credential.helper=',
        '-c', 'http.followRedirects=false', '-c', 'protocol.allow=never', '-c', 'protocol.https.allow=always', ...args
      ], {
        cwd: directory, shell: false, windowsHide: true, timeout: network ? 25000 : 6000,
        maxBuffer: 1024 * 1024, signal,
        env: {
          NODE_ENV: process.env.NODE_ENV, PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, TEMP: process.env.TEMP,
          TMP: process.env.TMP, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: join(directory, 'empty-global'),
          GIT_TERMINAL_PROMPT: '0', GIT_PROTOCOL_FROM_USER: '0', ...(network ? headers : {})
        }
      }, (error, stdout) => {
        if (!error) resolve({ code: 0, stdout });
        else if (typeof error.code === 'number' && !error.killed) resolve({ code: error.code, stdout });
        else reject(new Error('Git is unavailable, timed out, or the simulation was cancelled.'));
      });
    });
  }
  try {
    if ((await git(['init', '--bare', '--template='])).code) throw new Error('Could not initialize isolated Git.');
    if ((await git(['fetch', '--quiet', '--no-tags', '--no-recurse-submodules', '--depth=300', url, target, source], true)).code) {
      throw new Error('Could not fetch the selected commits into isolated Git.');
    }
    if ((await git(['merge-base', target, source])).code) throw new Error('No shared history found within the simulation limit.');
    const result = await git(['merge-tree', '--write-tree', '--name-only', '-z', target, source]);
    return parseMergeTree(result.code, result.stdout);
  } finally {
    await rm(directory, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
  }
}


export function parseMergeTree(code: number, stdout: string): MergeResult {
  if (code === 0) return { status: 'clean', files: [] };
  if (code !== 1) throw new Error('Git could not complete the merge simulation.');
  const [, ...paths] = stdout.split('\0');
  const boundary = paths.indexOf('');
  const files = boundary > 0 ? paths.slice(0, boundary) : [];
  if (!files.length) throw new Error('Git reported a conflict without parseable file evidence.');
  return { status: 'conflicted', files: [...new Set(files)].slice(0, 50) };
}
