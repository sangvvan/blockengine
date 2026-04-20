import * as React from 'react';
import { Link } from '@remix-run/react';
import { LoaderFunction, json } from '@remix-run/node';
import { getSessionTokenFromRequest } from '~/lib/auth/cookies';
import { getSessionByToken } from '~/lib/auth/session';
import { getUserById } from '~/lib/db/users';

export interface LoaderData {
  user: { id: string; email: string; name: string } | null;
}

export const loader: LoaderFunction = async ({ request }) => {
  try {
    const sessionToken = getSessionTokenFromRequest(request);
    if (!sessionToken) {
      return json<LoaderData>({ user: null });
    }

    const session = await getSessionByToken(sessionToken);
    if (!session) {
      return json<LoaderData>({ user: null });
    }

    const user = await getUserById(session.user_id);
    return json<LoaderData>({
      user: user
        ? { id: user.id, email: user.email, name: user.name }
        : null,
    });
  } catch (error) {
    console.error('Loader error:', error);
    return json<LoaderData>({ user: null });
  }
};

export const meta = () => [
  { title: 'BlockEngine — Multi-lingual Content Platform' },
  {
    name: 'description',
    content:
      'Create and share blog posts, photo albums, and community discussions.',
  },
];

export default function Index() {
  const { user } = React.useContext(
    React.createContext<LoaderData>({ user: null })
  );

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900">
      {/* Navigation */}
      <nav className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
            BlockEngine
          </h1>
          <div className="space-x-4">
            {!user ? (
              <>
                <Link
                  to="/auth/login"
                  className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-50"
                >
                  Log In
                </Link>
                <Link
                  to="/auth/register"
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                >
                  Sign Up
                </Link>
              </>
            ) : (
              <>
                <span className="text-slate-600 dark:text-slate-400">
                  {user.name}
                </span>
                <Link
                  to="/user/profile"
                  className="text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Profile
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-6xl mx-auto px-6 py-24 text-center">
        <h2 className="text-5xl font-bold text-slate-900 dark:text-slate-50 mb-6">
          Share Your Stories
        </h2>
        <p className="text-xl text-slate-600 dark:text-slate-400 mb-12 max-w-2xl mx-auto">
          Create multi-lingual blog posts, share photo albums, and discuss with
          our community. All in one platform.
        </p>

        {!user ? (
          <div className="space-x-4">
            <Link
              to="/auth/register"
              className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 font-medium"
            >
              Get Started
            </Link>
            <Link
              to="/auth/login"
              className="inline-block border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-slate-50 px-8 py-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 font-medium"
            >
              Log In
            </Link>
          </div>
        ) : (
          <div className="space-x-4">
            <Link
              to="/user/profile"
              className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 font-medium"
            >
              Go to Profile
            </Link>
          </div>
        )}
      </div>

      {/* Features Section */}
      <div className="bg-slate-50 dark:bg-slate-800 py-24">
        <div className="max-w-6xl mx-auto px-6">
          <h3 className="text-3xl font-bold text-slate-900 dark:text-slate-50 mb-12 text-center">
            Features
          </h3>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white dark:bg-slate-700 p-8 rounded-lg">
              <h4 className="text-xl font-bold text-slate-900 dark:text-slate-50 mb-4">
                📝 Blog Posts
              </h4>
              <p className="text-slate-600 dark:text-slate-400">
                Write and share blog posts in English and Vietnamese with
                automatic translation.
              </p>
            </div>
            <div className="bg-white dark:bg-slate-700 p-8 rounded-lg">
              <h4 className="text-xl font-bold text-slate-900 dark:text-slate-50 mb-4">
                🖼️ Photo Albums
              </h4>
              <p className="text-slate-600 dark:text-slate-400">
                Create and organize photo albums with captions and community
                discussions.
              </p>
            </div>
            <div className="bg-white dark:bg-slate-700 p-8 rounded-lg">
              <h4 className="text-xl font-bold text-slate-900 dark:text-slate-50 mb-4">
                💬 Forum
              </h4>
              <p className="text-slate-600 dark:text-slate-400">
                Join community channels and participate in discussions about
                your interests.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
