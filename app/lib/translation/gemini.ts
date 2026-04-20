import { GoogleGenerativeAI } from '@google/generative-ai';
import { getPostById } from '../db/posts.js';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

/**
 * Translate text to a target locale using Gemini Flash
 */
export async function translateText(
  text: string,
  targetLocale: 'vi'
): Promise<string> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY environment variable is not set');
  }

  const localeNames: Record<string, string> = {
    vi: 'Vietnamese',
  };

  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

  try {
    const prompt = `You are a professional translator. Translate the following text to ${localeNames[targetLocale]} while preserving the original meaning, tone, and formatting. Respond with ONLY the translated text, no explanations or notes.

Original text:
${text}`;

    const result = await model.generateContent(prompt);
    const translatedText = result.response.text();

    if (!translatedText) {
      throw new Error('Empty response from Gemini API');
    }

    return translatedText.trim();
  } catch (error) {
    if (error instanceof Error) {
      if (error.message.includes('rate limit')) {
        throw new Error('Translation rate limit reached. Please try again later.');
      }
      if (error.message.includes('timeout')) {
        throw new Error('Translation request timed out. Please try again.');
      }
    }
    throw error;
  }
}

/**
 * Translate a post's title and body
 */
export async function translatePost(
  postId: string,
  targetLocale: 'vi'
): Promise<{ title: string; body: string }> {
  const post = await getPostById(postId);
  if (!post) {
    throw new Error('Post not found');
  }

  try {
    // Translate title and body in parallel with timeout
    const timeoutMs = 30000; // 30 seconds timeout

    const titlePromise = Promise.race([
      translateText(post.title, targetLocale),
      new Promise<string>((_, reject) =>
        setTimeout(() => reject(new Error('Translation timeout')), timeoutMs)
      ),
    ]);

    const bodyPromise = Promise.race([
      translateText(post.body, targetLocale),
      new Promise<string>((_, reject) =>
        setTimeout(() => reject(new Error('Translation timeout')), timeoutMs)
      ),
    ]);

    const [translatedTitle, translatedBody] = await Promise.all([
      titlePromise,
      bodyPromise,
    ]);

    return {
      title: translatedTitle,
      body: translatedBody,
    };
  } catch (error) {
    console.error(`Error translating post ${postId}:`, error);
    throw error;
  }
}
