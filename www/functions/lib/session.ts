import { createHash, randomBytes } from 'node:crypto';

export interface SessionData {
  accessToken: string;
  userLogin: string;
  userId: number;
}

const COOKIE_NAME = 'shorty_session';

function getSessionSecret(env: Record<string, string>): string {
  const secret = env.SESSION_SECRET;
  if (!secret) throw new Error('SESSION_SECRET is not configured');
  return secret;
}

function sign(data: string, secret: string): string {
  return createHash('sha256').update(data + secret).digest('hex');
}

function serializeSession(data: SessionData, secret: string): string {
  const payload = JSON.stringify(data);
  const encoded = Buffer.from(payload).toString('base64url');
  const sig = sign(encoded, secret);
  return `${encoded}.${sig}`;
}

function parseSession(cookieValue: string, secret: string): SessionData | null {
  const dotIndex = cookieValue.lastIndexOf('.');
  if (dotIndex === -1) return null;
  const encoded = cookieValue.slice(0, dotIndex);
  const sig = cookieValue.slice(dotIndex + 1);
  const expected = sign(encoded, secret);
  if (!timingSafeEqual(sig, expected)) return null;
  try {
    const payload = Buffer.from(encoded, 'base64url').toString('utf-8');
    return JSON.parse(payload) as SessionData;
  } catch {
    return null;
  }
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
}

export function getSession(request: Request, env: Record<string, string>): SessionData | null {
  const cookieHeader = request.headers.get('cookie') ?? '';
  const cookies = parseCookies(cookieHeader);
  const raw = cookies[COOKIE_NAME];
  if (!raw) return null;
  try {
    return parseSession(raw, getSessionSecret(env));
  } catch {
    return null;
  }
}

export function setSessionCookie(data: SessionData, env: Record<string, string>): string {
  const value = serializeSession(data, getSessionSecret(env));
  // 7 days
  const maxAge = 60 * 60 * 24 * 7;
  return `${COOKIE_NAME}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}

export function clearSessionCookie(): string {
  return `${COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
}

function parseCookies(header: string): Record<string, string> {
  const result: Record<string, string> = {};
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key) result[key] = rest.join('=');
  }
  return result;
}

export function generateState(): string {
  return randomBytes(16).toString('hex');
}
