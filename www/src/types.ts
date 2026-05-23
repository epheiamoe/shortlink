/**
 * Represents a single short-link redirect rule.
 */
export interface ShortLink {
  id: string; // unique internal id (timestamp-based)
  type: 'exact';
  source: string; // e.g. "/abc"
  target: string; // e.g. "https://example.com"
  status: 301 | 302;
  isNew?: boolean;
  isModified?: boolean;
  isDeleted?: boolean;
  originalSource?: string; // for conflict detection
}

/**
 * Represents a namespace (pattern/splat) redirect rule.
 */
export interface NamespaceLink {
  id: string;
  type: 'namespace';
  source: string; // e.g. "/b/**"
  target: string; // e.g. "https://myblog.com/posts/:splats?lang=zh"
  status: 301 | 302;
  isNew?: boolean;
  isModified?: boolean;
  isDeleted?: boolean;
  originalSource?: string;
}

export type LinkRule = ShortLink | NamespaceLink;

export interface GitHubUser {
  login: string;
  id: number;
  avatar_url: string;
  name?: string;
}

export interface ApiResponse<T> {
  data: T;
  error?: string;
}

export interface BatchChange {
  added: LinkRule[];
  modified: LinkRule[];
  deleted: string[]; // sources (paths)
}

export interface SavePayload {
  changes: BatchChange;
  message?: string;
}
