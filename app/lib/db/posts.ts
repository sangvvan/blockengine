import { query } from './client.js';

export interface Post {
  id: string;
  author_id: string;
  locale: 'en' | 'vi';
  slug: string;
  title: string;
  body: string;
  meta_description: string | null;
  tags: string[];
  status: 'draft' | 'published';
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface PostLocale {
  id: string;
  post_id: string;
  locale: 'en' | 'vi';
  title: string;
  body: string;
  translated_by: string | null;
  translated_at: string;
  created_at: string;
  updated_at: string;
}

/**
 * Generate a unique slug from title
 */
export async function generateSlug(
  title: string,
  locale: 'en' | 'vi',
  authorId: string
): Promise<string> {
  // Convert title to slug format (lowercase, hyphenated)
  let slug = title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');

  // Check if slug already exists for this author/locale
  const baseSlug = slug;
  let counter = 1;

  while (true) {
    const result = await query<{ count: string }>(
      'SELECT COUNT(*) FROM posts WHERE author_id = $1 AND locale = $2 AND slug = $3',
      [authorId, locale, slug]
    );
    const count = parseInt(result.rows[0]?.count || '0', 10);
    if (count === 0) break;
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
}

/**
 * Create a new draft post
 */
export async function createPost(
  authorId: string,
  locale: 'en' | 'vi',
  title: string,
  body: string,
  tags: string[] = []
): Promise<Post> {
  const slug = await generateSlug(title, locale, authorId);

  const result = await query<Post>(
    `INSERT INTO posts (id, author_id, locale, slug, title, body, tags, status, created_at, updated_at)
     VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, 'draft', NOW(), NOW())
     RETURNING *`,
    [authorId, locale, slug, title, body, tags]
  );
  return result.rows[0];
}

/**
 * Get a draft post by ID (with ownership check)
 */
export async function getPostDraft(
  postId: string,
  authorId: string
): Promise<Post | null> {
  const result = await query<Post>(
    'SELECT * FROM posts WHERE id = $1 AND author_id = $2 AND status = $3',
    [postId, authorId, 'draft']
  );
  return result.rows[0] || null;
}

/**
 * Get a post by ID (ownership check)
 */
export async function getPostById(postId: string): Promise<Post | null> {
  const result = await query<Post>(
    'SELECT * FROM posts WHERE id = $1',
    [postId]
  );
  return result.rows[0] || null;
}

/**
 * Update a post (with ownership check)
 */
export async function updatePost(
  postId: string,
  authorId: string,
  title: string,
  body: string,
  tags: string[] = []
): Promise<Post> {
  const result = await query<Post>(
    `UPDATE posts
     SET title = $1, body = $2, tags = $3, updated_at = NOW()
     WHERE id = $4 AND author_id = $5
     RETURNING *`,
    [title, body, tags, postId, authorId]
  );
  if (result.rows.length === 0) {
    throw new Error('Post not found or unauthorized');
  }
  return result.rows[0];
}

/**
 * Publish a post (set status to published and published_at)
 */
export async function publishPost(
  postId: string,
  authorId: string
): Promise<Post> {
  const result = await query<Post>(
    `UPDATE posts
     SET status = 'published', published_at = NOW(), updated_at = NOW()
     WHERE id = $1 AND author_id = $2
     RETURNING *`,
    [postId, authorId]
  );
  if (result.rows.length === 0) {
    throw new Error('Post not found or unauthorized');
  }
  return result.rows[0];
}

/**
 * Get a published post by locale and slug
 */
export async function getPublishedPost(
  locale: 'en' | 'vi',
  slug: string
): Promise<Post | null> {
  const result = await query<Post>(
    'SELECT * FROM posts WHERE locale = $1 AND slug = $2 AND status = $3',
    [locale, slug, 'published']
  );
  return result.rows[0] || null;
}

/**
 * Get all posts by author (draft and published)
 */
export async function getPostsByAuthor(
  authorId: string,
  locale?: 'en' | 'vi'
): Promise<Post[]> {
  let sql = 'SELECT * FROM posts WHERE author_id = $1';
  const params: any[] = [authorId];

  if (locale) {
    sql += ' AND locale = $2';
    params.push(locale);
  }

  sql += ' ORDER BY created_at DESC';

  const result = await query<Post>(sql, params);
  return result.rows;
}

/**
 * Get blog list posts with pagination
 */
export async function getBlogListPosts(
  locale: 'en' | 'vi',
  page: number = 1,
  perPage: number = 10
): Promise<{ posts: Post[]; total: number }> {
  const offset = (page - 1) * perPage;

  const countResult = await query<{ count: string }>(
    'SELECT COUNT(*) FROM posts WHERE locale = $1 AND status = $2',
    [locale, 'published']
  );
  const total = parseInt(countResult.rows[0]?.count || '0', 10);

  const result = await query<Post>(
    `SELECT * FROM posts
     WHERE locale = $1 AND status = $2
     ORDER BY published_at DESC
     LIMIT $3 OFFSET $4`,
    [locale, 'published', perPage, offset]
  );

  return {
    posts: result.rows,
    total,
  };
}

// ============ Post Locales (Translations) ============

/**
 * Create a post locale (translation)
 */
export async function createPostLocale(
  postId: string,
  locale: 'en' | 'vi',
  title: string,
  body: string,
  translatedBy: string
): Promise<PostLocale> {
  const result = await query<PostLocale>(
    `INSERT INTO post_locales (id, post_id, locale, title, body, translated_by, translated_at, created_at, updated_at)
     VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, NOW(), NOW(), NOW())
     RETURNING *`,
    [postId, locale, title, body, translatedBy]
  );
  return result.rows[0];
}

/**
 * Get a post locale (translation) by post_id and locale
 */
export async function getPostLocale(
  postId: string,
  locale: 'en' | 'vi'
): Promise<PostLocale | null> {
  const result = await query<PostLocale>(
    'SELECT * FROM post_locales WHERE post_id = $1 AND locale = $2',
    [postId, locale]
  );
  return result.rows[0] || null;
}

/**
 * Update a post locale (translation)
 */
export async function updatePostLocale(
  postId: string,
  locale: 'en' | 'vi',
  title: string,
  body: string,
  translatedBy: string
): Promise<PostLocale> {
  const result = await query<PostLocale>(
    `UPDATE post_locales
     SET title = $1, body = $2, translated_by = $3, translated_at = NOW(), updated_at = NOW()
     WHERE post_id = $4 AND locale = $5
     RETURNING *`,
    [title, body, translatedBy, postId, locale]
  );
  if (result.rows.length === 0) {
    throw new Error('Post locale not found');
  }
  return result.rows[0];
}

/**
 * Get all locales for a post
 */
export async function getAllPostLocales(postId: string): Promise<PostLocale[]> {
  const result = await query<PostLocale>(
    'SELECT * FROM post_locales WHERE post_id = $1 ORDER BY locale ASC',
    [postId]
  );
  return result.rows;
}
