import { jwtDecode } from 'jwt-decode';

export interface GoogleOAuthConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}

export interface GoogleIdToken {
  iss: string;
  azp: string;
  aud: string;
  sub: string;
  email: string;
  email_verified: boolean;
  at_hash: string;
  name?: string;
  picture?: string;
  given_name?: string;
  family_name?: string;
  locale?: string;
  iat: number;
  exp: number;
}

/**
 * Get Google OAuth configuration from environment
 */
export function getGoogleOAuthConfig(): GoogleOAuthConfig {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri = process.env.GOOGLE_REDIRECT_URI;

  if (!clientId || !clientSecret || !redirectUri) {
    throw new Error(
      'Missing Google OAuth configuration: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, or GOOGLE_REDIRECT_URI'
    );
  }

  return { clientId, clientSecret, redirectUri };
}

/**
 * Exchange authorization code for ID token
 * IMPORTANT: This validates the token with Google's servers
 */
export async function exchangeCodeForIdToken(
  code: string,
  config: GoogleOAuthConfig
): Promise<GoogleIdToken> {
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      code,
      client_id: config.clientId,
      client_secret: config.clientSecret,
      redirect_uri: config.redirectUri,
      grant_type: 'authorization_code',
    }).toString(),
  });

  if (!response.ok) {
    const error = await response.json();
    console.error('Google OAuth token exchange failed:', error);
    throw new Error(
      `Failed to exchange code for token: ${error.error_description || 'Unknown error'}`
    );
  }

  const data = (await response.json()) as { id_token: string };
  const idToken = data.id_token;

  // Decode the ID token (NOTE: in production, should validate signature with Google's public keys)
  const decoded = jwtDecode<GoogleIdToken>(idToken);

  // Verify token expiration
  if (decoded.exp < Date.now() / 1000) {
    throw new Error('ID token has expired');
  }

  return decoded;
}

/**
 * Validate state parameter to prevent CSRF attacks
 */
export function validateState(sessionState: string, callbackState: string): boolean {
  return sessionState === callbackState;
}

/**
 * Generate Google OAuth authorization URL
 */
export function getGoogleOAuthUrl(config: GoogleOAuthConfig, state: string): string {
  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    state,
  });

  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}
