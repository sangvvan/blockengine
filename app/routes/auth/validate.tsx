import { LoaderFunction, redirect, json } from '@remix-run/node';
import { getValidationTokenByToken, deleteValidationToken } from '~/lib/db/validation-tokens';
import { getUserById } from '~/lib/db/users';
import { query } from '~/lib/db/client';

/**
 * TASK-006: Email validation endpoint
 * Validates email tokens sent in registration emails and activates accounts
 */

export const meta = () => [
  { title: 'Verify Email — BlockEngine' },
  {
    name: 'description',
    content: 'Verify your email address',
  },
];

export const loader: LoaderFunction = async ({ request }) => {
  try {
    const url = new URL(request.url);
    const token = url.searchParams.get('token');

    if (!token) {
      return json(
        { error: 'Missing validation token' },
        { status: 400 }
      );
    }

    // Look up validation token
    const validationToken = await getValidationTokenByToken(token);

    if (!validationToken) {
      return json(
        {
          error:
            'Invalid or expired token. Please request a new validation link.',
        },
        { status: 400 }
      );
    }

    // Get user
    const user = await getUserById(validationToken.user_id);
    if (!user) {
      return json(
        { error: 'User account not found' },
        { status: 404 }
      );
    }

    // Check if already activated
    const userActivated = await query<{ activated_at: string | null }>(
      'SELECT activated_at FROM users WHERE id = $1',
      [user.id]
    );

    if (userActivated.rows[0]?.activated_at) {
      // Account already verified
      return redirect('/auth/login?message=account_already_verified');
    }

    // Activate account (set activated_at timestamp)
    await query(
      'UPDATE users SET activated_at = NOW(), updated_at = NOW() WHERE id = $1',
      [user.id]
    );

    // Delete the validation token
    await deleteValidationToken(token);

    // Redirect to login with success message
    return redirect('/auth/login?message=email_verified');
  } catch (error) {
    console.error('Email validation error:', error);
    const message = error instanceof Error ? error.message : 'An error occurred during validation';
    return json(
      { error: message },
      { status: 500 }
    );
  }
};

/**
 * Email Validation Page (shows success or error message)
 */
export default function ValidateRoute() {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 flex items-center justify-center p-6">
      <div className="w-full max-w-sm text-center">
        <div className="text-4xl mb-8 animate-spin">⏳</div>
        <h1 className="text-3xl font-semibold text-slate-900 dark:text-slate-50 mb-3">
          Verifying email...
        </h1>
        <p className="text-slate-600 dark:text-slate-400">
          Please wait while we activate your account.
        </p>
      </div>
    </div>
  );
}
