import { type NextRequest } from 'next/server';
import { authCookie, config, cookieOptions, sessionToken } from '@/lib/session';
import { privateJson } from '@/lib/github';

export async function GET() {
  const settings = config();
  return privateJson({ connected: Boolean(await sessionToken()), configured: Boolean(settings), installUrl: settings?.installUrl });
}

export function DELETE(request: NextRequest) {
  if (request.headers.get('origin') !== (config()?.origin ?? request.nextUrl.origin)) {
    return privateJson({ error: 'Invalid request origin.' }, 403);
  }
  const response = privateJson({ connected: false });
  response.cookies.set(authCookie, '', cookieOptions(0));
  return response;
}
