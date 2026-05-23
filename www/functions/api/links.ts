import type { Env } from '../../functions/lib/auth';
import { requireAuth, authorizeUser, errorResponse, jsonResponse } from '../../functions/lib/auth';
import { getRepoFile } from '../../functions/lib/github';
import { CONFIG } from '../../_config';

export async function onRequest(context: { request: Request; env: Env }) {
  const { request, env } = context;

  try {
    const session = await requireAuth(request, env);
    await authorizeUser(session, env);

    const file = await getRepoFile(
      session.accessToken,
      CONFIG.deployment.repoOwner,
      CONFIG.deployment.repoName,
      '_redirects',
      CONFIG.deployment.branch
    );

    if (!file) {
      return jsonResponse({ content: '/   /index.html   302\n', sha: '' });
    }

    return jsonResponse(file);
  } catch (err) {
    if (err instanceof Error && 'status' in err) {
      return errorResponse(err.message, (err as { status: number }).status);
    }
    return errorResponse(err instanceof Error ? err.message : 'Unknown error', 500);
  }
}
