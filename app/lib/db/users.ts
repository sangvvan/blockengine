import { query } from './client.js';

export interface User {
  id: string;
  email: string;
  name: string;
  password_hash: string | null;
  avatar_url: string | null;
  role: 'user' | 'admin';
  locale: 'en' | 'vi';
  google_id: string | null;
  activated_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateUserFromGoogleInput {
  googleId: string;
  email: string;
  name: string;
  picture?: string;
}

/**
 * Look up a user by their Google ID
 */
export async function getUserByGoogleId(googleId: string): Promise<User | null> {
  try {
    const result = await query<User>(
      'SELECT * FROM users WHERE google_id = $1',
      [googleId]
    );
    return result.rows[0] || null;
  } catch (error) {
    console.error('Error looking up user by google_id:', error);
    throw error;
  }
}

/**
 * Create a new user from Google OAuth profile data
 */
export async function createUserFromGoogle(
  input: CreateUserFromGoogleInput
): Promise<User> {
  const { googleId, email, name, picture } = input;

  try {
    const result = await query<User>(
      `INSERT INTO users (id, email, name, password_hash, avatar_url, google_id, role, locale, created_at, updated_at)
       VALUES (gen_random_uuid(), $1, $2, NULL, $3, $4, 'user', 'en', NOW(), NOW())
       RETURNING *`,
      [email, name, picture || null, googleId]
    );
    return result.rows[0];
  } catch (error) {
    console.error('Error creating user from Google:', error);
    throw error;
  }
}

/**
 * Look up a user by email
 */
export async function getUserByEmail(email: string): Promise<User | null> {
  try {
    const result = await query<User>(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
    return result.rows[0] || null;
  } catch (error) {
    console.error('Error looking up user by email:', error);
    throw error;
  }
}

/**
 * Create a new user with email/password (for email registration)
 */
export async function createUserWithEmail(
  email: string,
  name: string,
  passwordHash: string
): Promise<User> {
  try {
    const result = await query<User>(
      `INSERT INTO users (id, email, name, password_hash, avatar_url, google_id, role, locale, created_at, updated_at)
       VALUES (gen_random_uuid(), $1, $2, $3, NULL, NULL, 'user', 'en', NOW(), NOW())
       RETURNING *`,
      [email, name, passwordHash]
    );
    return result.rows[0];
  } catch (error) {
    console.error('Error creating user with email:', error);
    throw error;
  }
}

/**
 * Get user by ID
 */
export async function getUserById(userId: string): Promise<User | null> {
  try {
    const result = await query<User>(
      'SELECT * FROM users WHERE id = $1',
      [userId]
    );
    return result.rows[0] || null;
  } catch (error) {
    console.error('Error looking up user by id:', error);
    throw error;
  }
}

/**
 * Update user avatar URL
 */
export async function updateAvatarUrl(
  userId: string,
  avatarUrl: string
): Promise<User> {
  try {
    const result = await query<User>(
      'UPDATE users SET avatar_url = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
      [avatarUrl, userId]
    );
    return result.rows[0];
  } catch (error) {
    console.error('Error updating avatar URL:', error);
    throw error;
  }
}
