/**
 * Session cookie management for Remix
 * Per ADR-001: Use secure HTTP-only cookies with 7-day expiration
 */

const SESSION_COOKIE_NAME = 'blockengine_session';
const SESSION_MAX_AGE = 7 * 24 * 60 * 60; // 7 days in seconds

export interface CookieOptions {
  secure?: boolean;
  httpOnly?: boolean;
  sameSite?: 'Strict' | 'Lax' | 'None';
  maxAge?: number;
  path?: string;
}

/**
 * Get session cookie string for Set-Cookie header
 */
export function getSessionCookie(
  token: string,
  options: CookieOptions = {}
): string {
  const {
    secure = process.env.NODE_ENV === 'production',
    httpOnly = true,
    sameSite = 'Lax',
    maxAge = SESSION_MAX_AGE,
    path = '/',
  } = options;

  const cookieParts = [
    `${SESSION_COOKIE_NAME}=${token}`,
    `Path=${path}`,
    `Max-Age=${maxAge}`,
    `SameSite=${sameSite}`,
  ];

  if (secure) {
    cookieParts.push('Secure');
  }

  if (httpOnly) {
    cookieParts.push('HttpOnly');
  }

  return cookieParts.join('; ');
}

/**
 * Clear session cookie
 */
export function clearSessionCookie(): string {
  return `${SESSION_COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax`;
}

/**
 * Extract session token from request cookies
 */
export function getSessionTokenFromRequest(request: Request): string | null {
  const cookieHeader = request.headers.get('Cookie');
  if (!cookieHeader) return null;

  const cookies = cookieHeader.split(';').map((c) => c.trim());
  for (const cookie of cookies) {
    const [name, value] = cookie.split('=');
    if (name === SESSION_COOKIE_NAME) {
      return value;
    }
  }

  return null;
}
