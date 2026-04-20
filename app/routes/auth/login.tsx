import * as React from 'react';
import { LoaderFunction, ActionFunction, redirect, json } from '@remix-run/node';
import { Form, useActionData, useNavigation, Link } from '@remix-run/react';
import { z } from 'zod';
import bcryptjs from 'bcryptjs';
import { getUserByEmail } from '~/lib/db/users';
import { createSession } from '~/lib/auth/session';
import { getSessionCookie, getSessionTokenFromRequest } from '~/lib/auth/cookies';
import { getSessionByToken } from '~/lib/auth/session';

/**
 * TASK-010: Login form and session management route
 * Handles email/password authentication for both email-registered and OAuth users
 */

const LoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginInput = z.infer<typeof LoginSchema>;

export interface ActionData {
  error?: string;
}

export const meta = () => [
  { title: 'Log In — BlockEngine' },
  {
    name: 'description',
    content: 'Log in to your BlockEngine account',
  },
];

/**
 * Loader: Redirect if already logged in
 */
export const loader: LoaderFunction = async ({ request }) => {
  const sessionToken = getSessionTokenFromRequest(request);
  if (sessionToken) {
    const session = await getSessionByToken(sessionToken);
    if (session) {
      return redirect('/');
    }
  }
  return json({ meta: { title: 'Log In', description: 'Log in to your BlockEngine account' } });
};

/**
 * Action: Handle login form submission
 */
export const action: ActionFunction = async ({ request }) => {
  if (request.method !== 'POST') {
    return json({ error: 'Method not allowed' }, { status: 405 });
  }

  try {
    const formData = await request.formData();
    const email = formData.get('email')?.toString() || '';
    const password = formData.get('password')?.toString() || '';

    // Validate input
    const result = LoginSchema.safeParse({ email, password });
    if (!result.success) {
      return json<ActionData>(
        { error: 'Invalid email or password' },
        { status: 400 }
      );
    }

    // Look up user by email
    const user = await getUserByEmail(email);
    if (!user) {
      // Generic error message to prevent email enumeration
      return json<ActionData>(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Check if user has a password (email-registered, not OAuth-only)
    if (!user.password_hash) {
      return json<ActionData>(
        {
          error:
            'This account was registered with Google. Please use "Sign in with Google" instead.',
        },
        { status: 400 }
      );
    }

    // Check if email has been activated (for email-registered accounts)
    if (!user.activated_at) {
      return json<ActionData>(
        {
          error:
            'Please verify your email before logging in. Check your inbox for the verification link.',
        },
        { status: 400 }
      );
    }

    // Verify password with bcrypt
    const passwordMatch = await bcryptjs.compare(password, user.password_hash);
    if (!passwordMatch) {
      return json<ActionData>(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Create session
    const sessionData = await createSession(user.id);
    const cookie = getSessionCookie(sessionData.token);

    // Redirect to home with session cookie
    return redirect('/', {
      headers: {
        'Set-Cookie': cookie,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    const message = error instanceof Error ? error.message : 'An error occurred during login';
    return json<ActionData>(
      { error: message },
      { status: 500 }
    );
  }
};

/**
 * Login Form Component
 */
function LoginForm({ error }: ActionData) {
  const navigation = useNavigation();
  const isLoading = navigation.state === 'submitting';

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <h1 className="text-3xl font-semibold text-slate-900 dark:text-slate-50 mb-6">
          Log In
        </h1>

        {error && (
          <div className="bg-red-50 dark:bg-red-900 text-red-700 dark:text-red-200 p-3 rounded-lg mb-6 flex gap-2">
            <span className="text-lg">⚠️</span>
            <span className="text-sm">{error}</span>
          </div>
        )}

        <Form method="post" className="space-y-4">
          {/* Email Input */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-900 dark:text-slate-50 mb-2">
              Email
            </label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="your@email.com"
              required
              className="w-full h-11 px-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              disabled={isLoading}
            />
          </div>

          {/* Password Input */}
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-900 dark:text-slate-50 mb-2">
              Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              placeholder="••••••••"
              required
              className="w-full h-11 px-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              disabled={isLoading}
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-11 mt-6 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? 'Logging in...' : 'Log In'}
          </button>
        </Form>

        {/* Links */}
        <div className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400 space-y-2">
          <div>
            Don't have an account?{' '}
            <Link to="/auth/register" className="text-violet-600 hover:underline">
              Sign up
            </Link>
          </div>
          <div>
            <Link to="#" className="text-violet-600 hover:underline">
              Forgot password?
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginRoute() {
  const actionData = useActionData<ActionData>();
  return <LoginForm {...actionData} />;
}
