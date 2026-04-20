import { query } from '../db/client.js';
import { randomBytes } from 'crypto';

export interface Session {
  id: string;
  user_id: string;
  token: string;
  expires_at: string;
  created_at: string;
}

/**
 * Create a new session for a user
 * Per ADR-001: Sessions are stored in PostgreSQL with HTTP-only cookie
 */
export async function createSession(userId: string): Promise<Session> {
  const token = randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

  try {
    const result = await query<Session>(
      `INSERT INTO sessions (id, user_id, token, expires_at, created_at)
       VALUES (gen_random_uuid(), $1, $2, $3, NOW())
       RETURNING *`,
      [userId, token, expiresAt.toISOString()]
    );
    return result.rows[0];
  } catch (error) {
    console.error('Error creating session:', error);
    throw error;
  }
}

/**
 * Get a session by token
 */
export async function getSessionByToken(token: string): Promise<Session | null> {
  try {
    const result = await query<Session>(
      'SELECT * FROM sessions WHERE token = $1 AND expires_at > NOW()',
      [token]
    );
    return result.rows[0] || null;
  } catch (error) {
    console.error('Error getting session by token:', error);
    throw error;
  }
}

/**
 * Delete a session
 */
export async function deleteSession(token: string): Promise<void> {
  try {
    await query('DELETE FROM sessions WHERE token = $1', [token]);
  } catch (error) {
    console.error('Error deleting session:', error);
    throw error;
  }
}

/**
 * Generate a secure random token for email validation
 */
export function generateValidationToken(): string {
  return randomBytes(32).toString('hex');
}
