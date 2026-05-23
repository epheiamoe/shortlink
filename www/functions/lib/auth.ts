import { getSession } from './session';
import { fetchGitHubUser, checkOrgMembership } from './github';
import type { SessionData } from './session';

export interface Env {
  GITHUB_CLIENT_ID: string;
  GITHUB_CLIENT_SECRET: string;
  SESSION_SECRET: string;
  CALLBACK_URL: string;
  AUTH_MODE?: 'personal' | 'org';
  ALLOWED_USERS?: string;
  GITHUB_ORG_NAME?: string;
  [key: string]: string | undefined;
}

export async function requireAuth(request: Request, env: Env): Promise<SessionData> {
  const session = getSession(request, env);
  if (!session) {
    throw new ApiError(401, 'Unauthorized');
  }
  return session;
}

export async function authorizeUser(session: SessionData, env: Env): Promise<void> {
  const mode = env.AUTH_MODE ?? 'org';

  if (mode === 'personal') {
    const allowed = (env.ALLOWED_USERS ?? '')
      .split(',')
      .map((u) => u.trim())
      .filter(Boolean);
    if (!allowed.includes(session.userLogin)) {
      throw new ApiError(403, 'User not allowed');
    }
    return;
  }

  if (mode === 'org') {
    const orgName = env.GITHUB_ORG_NAME;
    if (!orgName) {
      throw new ApiError(403, 'Organization not configured');
    }
    const isMember = await checkOrgMembership(session.accessToken, orgName, session.userLogin);
    if (!isMember) {
      throw new ApiError(403, 'Not an organization member');
    }
    return;
  }

  throw new ApiError(403, 'Invalid auth mode');
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string
  ) {
    super(message);
  }
}

export function jsonResponse<T>(data: T, status = 200): Response {
  return new Response(JSON.stringify({ data }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export function errorResponse(message: string, status = 500): Response {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}
