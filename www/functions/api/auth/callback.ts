import type { Env } from '../../functions/lib/auth';
import { ApiError, authorizeUser, errorResponse, jsonResponse } from '../../functions/lib/auth';
import { getSession, setSessionCookie, clearSessionCookie } from '../../functions/lib/session';
import { fetchGitHubUser } from '../../functions/lib/github';

interface TokenResponse {
  access_token: string;
  token_type: string;
  scope: string;
}

function parseCookies(header: string): Record<string, string> {
  const result: Record<string, string> = {};
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key) result[key] = rest.join('=');
  }
  return result;
}

export async function onRequest(context: { request: Request; env: Env }) {
  const { request, env } = context;
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');

  if (!code || !state) {
    return errorResponse('Missing code or state', 400);
  }

  const cookies = parseCookies(request.headers.get('cookie') ?? '');
  const expectedState = cookies['oauth_state'];
  if (!expectedState || expectedState !== state) {
    return errorResponse('Invalid state', 403);
  }

  try {
    // Exchange code for token
    const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: env.GITHUB_CLIENT_ID,
        client_secret: env.GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: env.CALLBACK_URL,
      }),
    });

    if (!tokenRes.ok) {
      return errorResponse('Failed to exchange token', 500);
    }

    const tokenData = (await tokenRes.json()) as TokenResponse;
    const accessToken = tokenData.access_token;
    if (!accessToken) {
      return errorResponse('No access token received', 500);
    }

    // Fetch user
    const user = await fetchGitHubUser(accessToken);

    // Check auth mode
    const session = {
      accessToken,
      userLogin: user.login,
      userId: user.id,
    };

    try {
      await authorizeUser(session, env);
    } catch (err) {
      // Clear any existing session and state cookies
      const headers = new Headers();
      headers.append('Set-Cookie', clearSessionCookie());
      headers.append('Set-Cookie', 'oauth_state=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0');
      headers.set('Location', '/?error=unauthorized');
      return new Response(null, { status: 302, headers });
    }

    // Set session
    const headers = new Headers();
    headers.append('Set-Cookie', setSessionCookie(session, env));
    headers.append('Set-Cookie', 'oauth_state=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0');
    headers.set('Location', '/admin');
    return new Response(null, { status: 302, headers });
  } catch (err) {
    return errorResponse(err instanceof Error ? err.message : 'OAuth callback failed', 500);
  }
}
