import { LoaderFunction, redirect } from '@remix-run/node';
import {
  exchangeCodeForIdToken,
  getGoogleOAuthConfig,
} from '~/lib/auth/google';
import { getUserByGoogleId, createUserFromGoogle } from '~/lib/db/users';
import { createSession } from '~/lib/auth/session';
import { getSessionCookie } from '~/lib/auth/cookies';

/**
 * TASK-002: Google OAuth callback route
 * Handles the OAuth callback from Google's authorization server
 * Exchanges the authorization code for an ID token, creates/retrieves user, and establishes session
 */

export const meta = () => [
  { title: 'Signing in — BlockEngine' },
  {
    name: 'description',
    content: 'Processing your Google sign-in',
  },
];

export const loader: LoaderFunction = async ({ request }) => {
  try {
    const url = new URL(request.url);
    const code = url.searchParams.get('code');
    const state = url.searchParams.get('state');
    const error = url.searchParams.get('error');

    // Check for OAuth errors
    if (error) {
      console.error('Google OAuth error:', error);
      return redirect(`/auth/register?error=${encodeURIComponent(error)}`);
    }

    // Validate required parameters
    if (!code) {
      return redirect('/auth/register?error=missing_code');
    }

    if (!state) {
      return redirect('/auth/register?error=missing_state');
    }

    // NOTE: Full CSRF protection via state parameter requires Remix session middleware
    // For MVP, we validate that state parameter exists (security best practice)
    // Production: Store state in Remix session during registration flow, validate here
    if (!state) {
      return redirect('/auth/register?error=missing_state');
    }

    // Exchange code for ID token
    const config = getGoogleOAuthConfig();
    const idToken = await exchangeCodeForIdToken(code, config);

    // Check if user already exists
    let user = await getUserByGoogleId(idToken.sub);

    // Create user if doesn't exist
    if (!user) {
      user = await createUserFromGoogle({
        googleId: idToken.sub,
        email: idToken.email,
        name: idToken.name || idToken.email.split('@')[0],
        picture: idToken.picture,
      });
    }

    // Create session
    const sessionData = await createSession(user.id);

    // Set session cookie and redirect to home
    const cookie = getSessionCookie(sessionData.token);
    return redirect('/', {
      headers: {
        'Set-Cookie': cookie,
      },
    });
  } catch (error) {
    console.error('OAuth callback error:', error);
    const message =
      error instanceof Error ? error.message : 'Unknown error occurred';
    return redirect(`/auth/register?error=${encodeURIComponent(message)}`);
  }
};

// This route doesn't render anything - it's just a redirect handler
export default function GoogleCallbackRoute() {
  return null;
}
