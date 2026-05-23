import type { SessionData } from './session';

const GITHUB_API_BASE = 'https://api.github.com';

export async function fetchGitHubUser(accessToken: string): Promise<{
  login: string;
  id: number;
  avatar_url: string;
  name?: string;
}> {
  const res = await fetch(`${GITHUB_API_BASE}/user`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    },
  });
  if (!res.ok) {
    throw new Error(`GitHub API error: ${res.status}`);
  }
  return (await res.json()) as { login: string; id: number; avatar_url: string; name?: string };
}

export async function checkOrgMembership(
  accessToken: string,
  orgName: string,
  username: string
): Promise<boolean> {
  const res = await fetch(`${GITHUB_API_BASE}/orgs/${encodeURIComponent(orgName)}/members/${encodeURIComponent(username)}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    },
  });
  return res.status === 204 || res.status === 302;
}

export async function getRepoFile(
  accessToken: string,
  owner: string,
  repo: string,
  path: string,
  branch: string
): Promise<{ content: string; sha: string } | null> {
  const url = new URL(`${GITHUB_API_BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encodeURIComponent(path)}`);
  url.searchParams.set('ref', branch);
  const res = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    },
  });
  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`GitHub API error: ${res.status}`);
  }
  const data = (await res.json()) as { content: string; sha: string };
  const decoded = Buffer.from(data.content, 'base64').toString('utf-8');
  return { content: decoded, sha: data.sha };
}

export async function updateRepoFile(
  accessToken: string,
  owner: string,
  repo: string,
  path: string,
  branch: string,
  content: string,
  sha: string,
  message: string
): Promise<void> {
  const url = `${GITHUB_API_BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encodeURIComponent(path)}`;
  const res = await fetch(url, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message,
      content: Buffer.from(content).toString('base64'),
      sha,
      branch,
    }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(`GitHub API error: ${res.status} ${JSON.stringify(body)}`);
  }
}
