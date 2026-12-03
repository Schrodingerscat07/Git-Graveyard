import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';

export const authCookie = 'gg-auth';
export const flowCookie = 'gg-flow';

export function config() {
  const { APP_URL, GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, GITHUB_APP_SLUG, SESSION_SECRET } = process.env;
  if (!APP_URL || !GITHUB_CLIENT_ID || !GITHUB_CLIENT_SECRET || !SESSION_SECRET ||
      !/^[a-f0-9]{64}$/i.test(SESSION_SECRET)) return null;
  const url = new URL(APP_URL);
  if (!(url.protocol === 'https:' || (url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname)))) return null;
  return {
    origin: url.origin, callback: url.origin + '/api/auth/callback',
    clientId: GITHUB_CLIENT_ID, clientSecret: GITHUB_CLIENT_SECRET,
    installUrl: GITHUB_APP_SLUG && /^[a-z0-9-]+$/.test(GITHUB_APP_SLUG)
      ? 'https://github.com/apps/' + GITHUB_APP_SLUG + '/installations/new' : undefined,
    key: Buffer.from(SESSION_SECRET, 'hex')
  };
}

export function cookieOptions(maxAge: number) {
  return { httpOnly: true, secure: config()?.origin.startsWith('https:') ?? true, sameSite: 'lax' as const, path: '/', maxAge };
}

export function seal(value: unknown, purpose: string, key: Buffer) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(Buffer.from(purpose));
  const data = Buffer.concat([cipher.update(JSON.stringify(value), 'utf8'), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), data]).toString('base64url');
}

export function unseal<T>(value: string | undefined, purpose: string, key: Buffer): T | null {
  if (!value) return null;
  try {
    const data = Buffer.from(value, 'base64url');
    const cipher = createDecipheriv('aes-256-gcm', key, data.subarray(0, 12));
    cipher.setAAD(Buffer.from(purpose));
    cipher.setAuthTag(data.subarray(12, 28));
    return JSON.parse(Buffer.concat([cipher.update(data.subarray(28)), cipher.final()]).toString()) as T;
  } catch {
    return null;
  }
}

export async function sessionToken() {
  const settings = config();
  if (!settings) return undefined;
  const cookie = (await cookies()).get(authCookie)?.value;
  const session = unseal<{ token: string; expires: number }>(cookie, authCookie, settings.key);
  return session && session.expires > Date.now() ? session.token : undefined;
}
