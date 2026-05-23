import type { Env } from '../../functions/lib/auth';
import { requireAuth, authorizeUser, errorResponse, jsonResponse } from '../../functions/lib/auth';
import { getRepoFile, updateRepoFile } from '../../functions/lib/github';
import { CONFIG } from '../../_config';

interface LinkRule {
  id: string;
  type: 'exact' | 'namespace';
  source: string;
  target: string;
  status: 301 | 302;
}

interface BatchChange {
  added: LinkRule[];
  modified: LinkRule[];
  deleted: string[];
}

interface SavePayload {
  changes: BatchChange;
  message?: string;
}

function parseRedirects(content: string): LinkRule[] {
  const lines = content.split('\n');
  const rules: LinkRule[] = [];
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const parts = line.split(/\s+/);
    if (parts.length < 2) continue;
    const source = parts[0];
    const target = parts[1];
    const status = parts[2] ? (parseInt(parts[2], 10) as 301 | 302) : 302;
    if (!source.startsWith('/')) continue;
    const isNs = source.endsWith('/*') || source.endsWith('/**');
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    rules.push({
      id,
      type: isNs ? 'namespace' : 'exact',
      source,
      target: isNs ? target.replace(/:splats/g, '$1') : target,
      status,
    });
  }
  return rules;
}

function serializeRedirects(rules: LinkRule[]): string {
  const lines: string[] = ['/   /index.html   302'];
  for (const rule of rules) {
    if (rule.type === 'namespace') {
      const storedTarget = rule.target.replace(/\$1/g, ':splats');
      lines.push(`${rule.source}   ${storedTarget}   ${rule.status}`);
    } else {
      lines.push(`${rule.source}   ${rule.target}   ${rule.status}`);
    }
  }
  return lines.join('\n') + '\n';
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function findConflicts(rules: LinkRule[]): string[] {
  const errors: string[] = [];

  // Duplicate exact sources
  const exactMap = new Map<string, number>();
  for (let i = 0; i < rules.length; i++) {
    const r = rules[i];
    if (r.type !== 'exact') continue;
    if (exactMap.has(r.source)) {
      errors.push(`重复的短码: ${r.source}`);
    }
    exactMap.set(r.source, i);
  }

  // Namespace / exact overlaps
  const namespaces = rules.filter((r) => r.type === 'namespace');
  for (const ns of namespaces) {
    const regexPattern = '^' + escapeRegex(ns.source).replace(/\\\*\*/g, '.*').replace(/\\\*/g, '[^/]*') + '$';
    const regex = new RegExp(regexPattern);
    for (const r of rules) {
      if (r.type === 'namespace') continue;
      if (regex.test(r.source)) {
        errors.push(`冲突: ${r.source} 与命名空间 ${ns.source} 重叠`);
      }
    }
  }

  return errors;
}

function generateCommitMessage(changes: BatchChange): string {
  const parts: string[] = [];
  if (changes.added.length > 0) {
    const names = changes.added.map((r) => r.source).join(', ');
    parts.push(`新增 ${changes.added.length} 条规则 (${names})`);
  }
  if (changes.modified.length > 0) {
    const names = changes.modified.map((r) => r.source).join(', ');
    parts.push(`修改 ${changes.modified.length} 条规则 (${names})`);
  }
  if (changes.deleted.length > 0) {
    parts.push(`删除 ${changes.deleted.length} 条规则`);
  }
  return parts.join('; ') || '更新短链接规则';
}

export async function onRequest(context: { request: Request; env: Env }) {
  const { request, env } = context;

  try {
    const session = await requireAuth(request, env);
    await authorizeUser(session, env);

    const payload = (await request.json()) as SavePayload;
    const { changes, message } = payload;

    // Fetch current file
    const file = await getRepoFile(
      session.accessToken,
      CONFIG.deployment.repoOwner,
      CONFIG.deployment.repoName,
      '_redirects',
      CONFIG.deployment.branch
    );

    let currentRules: LinkRule[] = [];
    let currentSha = '';
    if (file) {
      currentRules = parseRedirects(file.content);
      currentSha = file.sha;
    } else {
      currentRules = parseRedirects('/   /index.html   302\n');
    }

    // Apply changes
    const ruleMap = new Map<string, LinkRule>(currentRules.map((r) => [r.source, r]));

    for (const added of changes.added) {
      if (ruleMap.has(added.source)) {
        throw new Error(`短码 ${added.source} 已存在`);
      }
      ruleMap.set(added.source, added);
    }

    for (const modified of changes.modified) {
      const existing = ruleMap.get(modified.source);
      if (!existing) {
        throw new Error(`要修改的规则 ${modified.source} 不存在`);
      }
      ruleMap.set(modified.source, modified);
    }

    for (const deletedSource of changes.deleted) {
      ruleMap.delete(deletedSource);
    }

    // Rebuild array and check conflicts
    const newRules = Array.from(ruleMap.values());
    const conflicts = findConflicts(newRules);
    if (conflicts.length > 0) {
      return errorResponse(conflicts.join('; '), 409);
    }

    const newContent = serializeRedirects(newRules);
    const commitMsg = message || generateCommitMessage(changes);

    await updateRepoFile(
      session.accessToken,
      CONFIG.deployment.repoOwner,
      CONFIG.deployment.repoName,
      '_redirects',
      CONFIG.deployment.branch,
      newContent,
      currentSha || 'unknown',
      commitMsg
    );

    return jsonResponse({ success: true });
  } catch (err) {
    if (err instanceof Error && 'status' in err) {
      return errorResponse(err.message, (err as { status: number }).status);
    }
    return errorResponse(err instanceof Error ? err.message : 'Unknown error', 500);
  }
}
