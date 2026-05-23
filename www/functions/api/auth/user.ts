import type { Env } from '../../functions/lib/auth';
import { requireAuth, authorizeUser, errorResponse, jsonResponse } from '../../functions/lib/auth';
import { fetchGitHubUser } from '../../functions/lib/github';

export async function onRequest(context: { request: Request; env: Env }) {
  const { request, env } = context;

  try {
    const session = await requireAuth(request, env);
    await authorizeUser(session, env);
    const user = await fetchGitHubUser(session.accessToken);
    return jsonResponse(user);
  } catch (err) {
    if (err instanceof Error && 'status' in err) {
      return errorResponse(err.message, (err as { status: number }).status);
    }
    return errorResponse(err instanceof Error ? err.message : 'Unknown error', 500);
  }
}
