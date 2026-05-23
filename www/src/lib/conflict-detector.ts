import type { LinkRule, ShortLink, NamespaceLink } from '~/types';
import { findConflictingNamespace, findConflictingExactLinks, findDuplicateSources } from './redirects-parser';

export interface ConflictReport {
  duplicates: Map<string, LinkRule[]>;
  namespaceConflicts: { rule: ShortLink; namespace: NamespaceLink }[];
  exactConflicts: { rule: NamespaceLink; exacts: ShortLink[] }[];
}

/**
 * Run full conflict detection on the current rule set.
 */
export function detectConflicts(rules: LinkRule[]): ConflictReport {
  const duplicates = findDuplicateSources(rules);
  const namespaceConflicts: { rule: ShortLink; namespace: NamespaceLink }[] = [];
  const exactConflicts: { rule: NamespaceLink; exacts: ShortLink[] }[] = [];

  for (const rule of rules) {
    if (rule.isDeleted) continue;
    if (rule.type === 'exact') {
      const ns = findConflictingNamespace(rule.source, rules);
      if (ns) namespaceConflicts.push({ rule, namespace: ns });
    } else {
      const exacts = findConflictingExactLinks(rule.source, rules);
      if (exacts.length > 0) exactConflicts.push({ rule, exacts });
    }
  }

  return { duplicates, namespaceConflicts, exactConflicts };
}

/**
 * Detect true concurrency conflicts:
 * If a rule's originalSource differs from the current remote source,
 * it means someone else changed or deleted it since we last fetched.
 */
export function detectConcurrencyConflicts(
  localRules: LinkRule[],
  remoteRules: LinkRule[]
): { rule: LinkRule; remote?: LinkRule }[] {
  const conflicts: { rule: LinkRule; remote?: LinkRule }[] = [];

  for (const local of localRules) {
    if (local.isNew) continue; // new rules can't have concurrency conflicts
    if (local.isDeleted) {
      // If we want to delete a rule, check if it still exists remotely with same source
      const remote = remoteRules.find((r) => r.source === local.originalSource && !r.isDeleted);
      if (!remote) {
        // Already deleted remotely - not a conflict, just stale
        continue;
      }
      // Still exists, but if it was modified remotely (source changed), that's a conflict
      // Actually we compare by originalSource, which was set when we fetched.
      // If remote still has originalSource but other fields changed, it's still a conflict.
      // For simplicity: any remote change to a rule we intend to delete is a conflict.
      if (remote.isModified) {
        conflicts.push({ rule: local, remote });
      }
    } else if (local.isModified) {
      const remote = remoteRules.find((r) => r.source === local.originalSource && !r.isDeleted);
      if (!remote) {
        // Deleted remotely while we modified it
        conflicts.push({ rule: local });
      } else if (remote.isModified) {
        // Someone else also modified it
        conflicts.push({ rule: local, remote });
      }
    }
  }

  return conflicts;
}
