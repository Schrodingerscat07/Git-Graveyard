import { NextResponse, type NextRequest } from 'next/server';
import { authCookie, config, cookieOptions, flowCookie, seal, unseal } from '@/lib/session';

export async function GET(request: NextRequest) {
  const settings = config();
  const origin = settings?.origin ?? request.nextUrl.origin;
  const finish = (result: string) => {
    const response = NextResponse.redirect(new URL('/?github=' + result, origin));
    response.cookies.set(flowCookie, '', cookieOptions(0));
    response.headers.set('Cache-Control', 'no-store');
    return response;
  };
  if (!settings) return finish('unconfigured');
  const flow = unseal<{ state: string; verifier: string; expires: number }>(
    request.cookies.get(flowCookie)?.value, flowCookie, settings.key
  );
  const code = request.nextUrl.searchParams.get('code');
  if (!code || !flow || flow.expires < Date.now() || request.nextUrl.searchParams.get('state') !== flow.state) {
    return finish('failed');
  }
  try {
    const exchange = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST', headers: { Accept: 'application/json' }, cache: 'no-store',
      redirect: 'error', signal: AbortSignal.timeout(12000), body: new URLSearchParams({
        client_id: settings.clientId, client_secret: settings.clientSecret, code,
        redirect_uri: settings.callback, code_verifier: flow.verifier
      })
    });
    const result = await exchange.json();
    if (!exchange.ok || typeof result.access_token !== 'string' || !result.access_token.startsWith('ghu_')) return finish('failed');
    const maxAge = Math.min(28800, Number(result.expires_in) || 28800);
    const response = finish('connected');
    response.cookies.set(authCookie, seal({ token: result.access_token, expires: Date.now() + maxAge * 1000 }, authCookie, settings.key), cookieOptions(maxAge));
    return response;
  } catch {
    return finish('failed');
  }
}
