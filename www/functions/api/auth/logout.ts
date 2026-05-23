import { clearSessionCookie } from '../../functions/lib/session';

export async function onRequest() {
  const headers = new Headers();
  headers.append('Set-Cookie', clearSessionCookie());
  headers.set('Location', '/');
  return new Response(null, { status: 302, headers });
}
