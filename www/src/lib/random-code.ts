const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

/**
 * Generate a random short code of given length (default 4).
 */
export function generateShortCode(length = 4): string {
  let result = '';
  for (let i = 0; i < length; i++) {
    result += CHARS.charAt(Math.floor(Math.random() * CHARS.length));
  }
  return result;
}

/**
 * Generate a unique short code that does not collide with existing sources.
 */
export function generateUniqueCode(existingSources: string[], length = 4, maxAttempts = 100): string {
  for (let i = 0; i < maxAttempts; i++) {
    const code = generateShortCode(length);
    const source = `/${code}`;
    if (!existingSources.includes(source)) return code;
  }
  // Fallback to longer code if collisions persist
  return generateUniqueCode(existingSources, length + 1, maxAttempts);
}
