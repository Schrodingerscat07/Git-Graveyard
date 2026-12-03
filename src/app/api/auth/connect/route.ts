import { createHash, randomBytes } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { config, cookieOptions, flowCookie, seal } from '@/lib/session';

export function GET(request: NextRequest) {
  const settings = config();
  if (!settings) return NextResponse.redirect(new URL('/?github=unconfigured', request.url));
  const state = randomBytes(32).toString('base64url');
  const verifier = randomBytes(32).toString('base64url');
  const url = new URL('https://github.com/login/oauth/authorize');
  url.search = new URLSearchParams({
    client_id: settings.clientId, redirect_uri: settings.callback, state,
    code_challenge: createHash('sha256').update(verifier).digest('base64url'),
    code_challenge_method: 'S256'
  }).toString();
  const response = NextResponse.redirect(url);
  response.cookies.set(flowCookie, seal({ state, verifier, expires: Date.now() + 600000 }, flowCookie, settings.key), cookieOptions(600));
  return response;
}
