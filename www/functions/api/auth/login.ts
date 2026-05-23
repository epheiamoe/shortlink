import type { Env, ApiError } from '../../functions/lib/auth';
import { generateState, setSessionCookie } from '../../functions/lib/session';

export async function onRequest(context: { request: Request; env: Env }) {
  const { env } = context;
  const state = generateState();
  const url = new URL('https://github.com/login/oauth/authorize');
  url.searchParams.set('client_id', env.GITHUB_CLIENT_ID);
  url.searchParams.set('redirect_uri', env.CALLBACK_URL);
  url.searchParams.set('scope', 'read:org read:user repo');
  url.searchParams.set('state', state);

  const cookie = `oauth_state=${state}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600`;
  return new Response(null, {
    status: 302,
    headers: {
      Location: url.toString(),
      'Set-Cookie': cookie,
    },
  });
}
