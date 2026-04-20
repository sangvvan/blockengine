import * as React from 'react';
import { LoaderFunction, ActionFunction, redirect, json } from '@remix-run/node';
import { Form, useActionData, useNavigation, Link } from '@remix-run/react';
import { z } from 'zod';
import bcryptjs from 'bcryptjs';
import { createUserWithEmail, getUserByEmail } from '~/lib/db/users';
import { createValidationToken } from '~/lib/db/validation-tokens';
import { generateValidationToken } from '~/lib/auth/session';
import { sendEmail, generateValidationEmailHtml } from '~/lib/email/sendmail';
import { getSessionTokenFromRequest } from '~/lib/auth/cookies';
import { getSessionByToken } from '~/lib/auth/session';

/**
 * TASK-004 & TASK-005: Email registration form and action
 * Handles email registration with password hashing and validation email
 */

// Zod schema for form validation (client-side + server-side)
const RegistrationSchema = z.object({
  email: z
    .string()
    .email('Invalid email address')
    .max(255, 'Email must be less than 255 characters'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/\d/, 'Password must contain at least one number'),
});

type RegistrationInput = z.infer<typeof RegistrationSchema>;

export interface ActionData {
  error?: string;
  success?: boolean;
  email?: string;
}

export const meta = () => [
  { title: 'Sign Up — BlockEngine' },
  {
    name: 'description',
    content: 'Create your BlockEngine account',
  },
];

/**
 * Loader: Ensure user is not already logged in
 */
export const loader: LoaderFunction = async ({ request }) => {
  const sessionToken = getSessionTokenFromRequest(request);
  if (sessionToken) {
    const session = await getSessionByToken(sessionToken);
    if (session) {
      return redirect('/');
    }
  }
  return json({ meta: { title: 'Register', description: 'Create your BlockEngine account' } });
};

/**
 * Action: Handle registration form submission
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
    const result = RegistrationSchema.safeParse({ email, password });
    if (!result.success) {
      const firstError = result.error.errors[0];
      return json<ActionData>(
        { error: firstError.message },
        { status: 400 }
      );
    }

    // Check for duplicate email
    const existingUser = await getUserByEmail(email);
    if (existingUser) {
      return json<ActionData>(
        { error: 'This email is already registered. Please log in instead.' },
        { status: 400 }
      );
    }

    // Hash password with bcrypt (ADR-002: cost factor 12)
    const passwordHash = await bcryptjs.hash(result.data.password, 12);

    // Create user (without activation - user must verify email first)
    const user = await createUserWithEmail(email, email.split('@')[0], passwordHash);

    // Generate validation token
    const validationToken = generateValidationToken();
    await createValidationToken(user.id, validationToken);

    // Send validation email
    const emailHtml = generateValidationEmailHtml(email, validationToken);
    await sendEmail({
      to: email,
      subject: 'Verify your BlockEngine email address',
      html: emailHtml,
    });

    // Return success response
    return json<ActionData>(
      { success: true, email },
      { status: 201 }
    );
  } catch (error) {
    console.error('Registration error:', error);
    const message = error instanceof Error ? error.message : 'An error occurred during registration';
    return json<ActionData>(
      { error: message },
      { status: 500 }
    );
  }
};

/**
 * Registration Form Component
 */
interface FormErrors {
  email?: string;
  password?: string;
}

function RegistrationForm({ error, success, email }: ActionData) {
  const navigation = useNavigation();
  const isLoading = navigation.state === 'submitting';

  const [password, setPassword] = React.useState('');
  const [errors, setErrors] = React.useState<FormErrors>({});

  // Client-side validation as user types
  const validatePassword = (pwd: string) => {
    const newErrors: FormErrors = {};
    if (pwd.length < 8) {
      newErrors.password = 'At least 8 characters';
    } else if (!/[A-Z]/.test(pwd)) {
      newErrors.password = 'One uppercase letter';
    } else if (!/\d/.test(pwd)) {
      newErrors.password = 'One number';
    }
    setErrors(newErrors);
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
    validatePassword(e.target.value);
  };

  // Check password requirements
  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const passwordValid = hasMinLength && hasUppercase && hasNumber;

  if (success && email) {
    return (
      <div className="min-h-screen bg-white dark:bg-slate-900 flex items-center justify-center p-6">
        <div className="w-full max-w-sm text-center">
          <div className="text-4xl mb-8">✉️</div>
          <h1 className="text-3xl font-semibold text-slate-900 dark:text-slate-50 mb-3">
            Check your email
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mb-8">
            We've sent a verification link to <strong>{email}</strong>. Click it to activate your account.
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-500">
            Didn't receive the email? Check your spam folder or{' '}
            <Link to="/auth/register" className="text-violet-600 hover:underline">
              try again
            </Link>
            .
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <h1 className="text-3xl font-semibold text-slate-900 dark:text-slate-50 mb-6">
          Create Account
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
              value={password}
              onChange={handlePasswordChange}
              required
              className="w-full h-11 px-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              disabled={isLoading}
            />
          </div>

          {/* Password Requirements Checklist */}
          <div className="mt-4 space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <span className={hasMinLength ? 'text-green-600' : 'text-slate-400'}>
                {hasMinLength ? '✓' : '◯'}
              </span>
              <span className={hasMinLength ? 'text-green-600' : 'text-slate-500'}>
                At least 8 characters
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className={hasUppercase ? 'text-green-600' : 'text-slate-400'}>
                {hasUppercase ? '✓' : '◯'}
              </span>
              <span className={hasUppercase ? 'text-green-600' : 'text-slate-500'}>
                One uppercase letter
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className={hasNumber ? 'text-green-600' : 'text-slate-400'}>
                {hasNumber ? '✓' : '◯'}
              </span>
              <span className={hasNumber ? 'text-green-600' : 'text-slate-500'}>
                One number
              </span>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={!passwordValid || isLoading}
            className="w-full h-11 mt-6 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? 'Creating account...' : 'Sign up'}
          </button>
        </Form>

        {/* Links */}
        <div className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
          Already have an account?{' '}
          <Link to="/auth/login" className="text-violet-600 hover:underline">
            Log in
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function RegisterRoute() {
  const actionData = useActionData<ActionData>();
  return <RegistrationForm {...actionData} />;
}
