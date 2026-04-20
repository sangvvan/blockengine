import { json, redirect } from '@remix-run/node';
import type { ActionFunction } from '@remix-run/node';
import { getSessionTokenFromRequest } from '~/lib/auth/cookies';
import { getSessionByToken } from '~/lib/auth/session';
import { getUserById } from '~/lib/db/users';
import {
  getPublishedPost,
  createPostLocale,
  getPostLocale,
  updatePostLocale,
} from '~/lib/db/posts';
import { translatePost } from '~/lib/translation/gemini';

/**
 * POST handler for translating a blog post
 * Validates ownership and initiates translation
 */
export const action: ActionFunction = async ({ request, params }) => {
  if (request.method !== 'POST') {
    return json({ error: 'Method not allowed' }, { status: 405 });
  }

  // Check authentication
  const sessionToken = getSessionTokenFromRequest(request);
  if (!sessionToken) {
    return json({ error: 'Unauthorized' }, { status: 401 });
  }

  const session = await getSessionByToken(sessionToken);
  if (!session) {
    return json({ error: 'Unauthorized' }, { status: 401 });
  }

  const user = await getUserById(session.user_id);
  if (!user) {
    return json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { locale, slug } = params;

    // Validate parameters
    if (!locale || !slug) {
      return json({ error: 'Missing parameters' }, { status: 400 });
    }

    if (locale !== 'en' && locale !== 'vi') {
      return json({ error: 'Invalid locale' }, { status: 400 });
    }

    // Get the published post
    const post = await getPublishedPost(locale as 'en' | 'vi', slug);
    if (!post) {
      return json({ error: 'Post not found' }, { status: 404 });
    }

    // Check ownership
    if (post.author_id !== user.id) {
      return json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Can only translate FROM English to Vietnamese
    if (locale !== 'en') {
      return json(
        { error: 'Can only translate from English posts' },
        { status: 400 }
      );
    }

    // Get target locale from form data
    const formData = await request.formData();
    const targetLocale = (formData.get('targetLocale') as string) || 'vi';

    if (targetLocale !== 'vi') {
      return json({ error: 'Invalid target locale' }, { status: 400 });
    }

    // Check if translation already exists
    const existingLocale = await getPostLocale(post.id, targetLocale as 'en' | 'vi');

    try {
      // Call Gemini to translate
      const { title: translatedTitle, body: translatedBody } =
        await translatePost(post.id, targetLocale as 'en' | 'vi');

      // Save translation to database
      if (existingLocale) {
        // Update existing translation
        await updatePostLocale(
          post.id,
          targetLocale as 'en' | 'vi',
          translatedTitle,
          translatedBody,
          'gemini-2.0-flash'
        );
      } else {
        // Create new translation
        await createPostLocale(
          post.id,
          targetLocale as 'en' | 'vi',
          translatedTitle,
          translatedBody,
          'gemini-2.0-flash'
        );
      }

      // Redirect to the translated post
      return redirect(`/blog/${targetLocale}/${slug}`);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Translation failed';

      console.error('Translation error:', error);

      // Return error response with retry information
      return json(
        {
          error: errorMessage,
          retryable: errorMessage.includes('rate limit') || errorMessage.includes('timeout'),
          postId: post.id,
          targetLocale,
        },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Translation action error:', error);
    return json(
      {
        error:
          error instanceof Error ? error.message : 'An error occurred',
      },
      { status: 500 }
    );
  }
};
