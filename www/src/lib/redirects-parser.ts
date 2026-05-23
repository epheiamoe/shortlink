import type { LinkRule, ShortLink, NamespaceLink } from '~/types';

const SOURCE_RE = /^(\/[^\s]+)$/;
const NAMESPACE_RE = /^(\/[^\s]*\/(\*|\*\*))$/;

function isNamespaceSource(src: string): boolean {
  return NAMESPACE_RE.test(src);
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Parse _redirects file content into structured rules.
 * Lines starting with '#' or empty lines are ignored.
 */
export function parseRedirects(content: string): LinkRule[] {
  const lines = content.split('\n');
  const rules: LinkRule[] = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    const parts = line.split(/\s+/);
    if (parts.length < 2) continue;

    const source = parts[0]!;
    const target = parts[1]!;
    const status = parts[2] ? (parseInt(parts[2], 10) as 301 | 302) : 302;

    if (!SOURCE_RE.test(source) && !NAMESPACE_RE.test(source)) continue;

    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    if (isNamespaceSource(source)) {
      // Convert :splats back to $1 for UI display
      const uiTarget = target.replace(/:splats/g, '$1');
      const rule: NamespaceLink = {
        id,
        type: 'namespace',
        source,
        target: uiTarget,
        status: status === 301 ? 301 : 302,
        originalSource: source,
      };
      rules.push(rule);
    } else {
      const rule: ShortLink = {
        id,
        type: 'exact',
        source,
        target,
        status: status === 301 ? 301 : 302,
        originalSource: source,
      };
      rules.push(rule);
    }
  }

  return rules;
}

/**
 * Serialize rules back to _redirects format.
 * Ensures the first line is always `/ /index.html 302`.
 */
export function serializeRedirects(rules: LinkRule[]): string {
  const lines: string[] = ['/   /index.html   302'];

  const activeRules = rules.filter((r) => !r.isDeleted);

  for (const rule of activeRules) {
    if (rule.type === 'namespace') {
      // Convert $1 back to :splats for storage
      const storedTarget = rule.target.replace(/\$1/g, ':splats');
      lines.push(`${rule.source}   ${storedTarget}   ${rule.status}`);
    } else {
      lines.push(`${rule.source}   ${rule.target}   ${rule.status}`);
    }
  }

  return lines.join('\n') + '\n';
}

/**
 * Check if a source path conflicts with an existing namespace.
 * For example, /b/xyz conflicts with namespace /b/**.
 */
export function findConflictingNamespace(source: string, rules: LinkRule[]): NamespaceLink | undefined {
  for (const rule of rules) {
    if (rule.type !== 'namespace' || rule.isDeleted) continue;
    const nsSource = rule.source;
    // Convert namespace pattern to regex
    // /b/**  matches /b/anything
    // /b/*   matches /b/one-segment
    const regexPattern = '^' + escapeRegex(nsSource).replace(/\\\*\*/g, '.*').replace(/\\\*/g, '[^/]*') + '$';
    const regex = new RegExp(regexPattern);
    if (regex.test(source)) {
      return rule as NamespaceLink;
    }
  }
  return undefined;
}

/**
 * Check if a namespace conflicts with any existing exact link.
 */
export function findConflictingExactLinks(namespaceSource: string, rules: LinkRule[]): ShortLink[] {
  const conflicts: ShortLink[] = [];
  const regexPattern = '^' + escapeRegex(namespaceSource).replace(/\\\*\*/g, '.*').replace(/\\\*/g, '[^/]*') + '$';
  const regex = new RegExp(regexPattern);

  for (const rule of rules) {
    if (rule.type !== 'exact' || rule.isDeleted) continue;
    if (regex.test(rule.source)) {
      conflicts.push(rule as ShortLink);
    }
  }
  return conflicts;
}

/**
 * Check for duplicate exact sources among active rules.
 */
export function findDuplicateSources(rules: LinkRule[]): Map<string, LinkRule[]> {
  const map = new Map<string, LinkRule[]>();
  const activeExact = rules.filter((r) => r.type === 'exact' && !r.isDeleted);
  for (const rule of activeExact) {
    const existing = map.get(rule.source) ?? [];
    existing.push(rule);
    map.set(rule.source, existing);
  }
  const duplicates = new Map<string, LinkRule[]>();
  for (const [source, items] of map) {
    if (items.length > 1) duplicates.set(source, items);
  }
  return duplicates;
}
