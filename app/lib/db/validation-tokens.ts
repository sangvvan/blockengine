import { query } from './client.js';

export interface ValidationToken {
  id: string;
  user_id: string;
  token: string;
  expires_at: string;
  created_at: string;
}

/**
 * Create a validation token for email registration
 */
export async function createValidationToken(
  userId: string,
  token: string
): Promise<ValidationToken> {
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

  try {
    const result = await query<ValidationToken>(
      `INSERT INTO validation_tokens (id, user_id, token, expires_at, created_at)
       VALUES (gen_random_uuid(), $1, $2, $3, NOW())
       RETURNING *`,
      [userId, token, expiresAt.toISOString()]
    );
    return result.rows[0];
  } catch (error) {
    console.error('Error creating validation token:', error);
    throw error;
  }
}

/**
 * Get validation token by token string
 */
export async function getValidationTokenByToken(
  token: string
): Promise<ValidationToken | null> {
  try {
    const result = await query<ValidationToken>(
      'SELECT * FROM validation_tokens WHERE token = $1 AND expires_at > NOW()',
      [token]
    );
    return result.rows[0] || null;
  } catch (error) {
    console.error('Error getting validation token:', error);
    throw error;
  }
}

/**
 * Delete validation token after use
 */
export async function deleteValidationToken(token: string): Promise<void> {
  try {
    await query('DELETE FROM validation_tokens WHERE token = $1', [token]);
  } catch (error) {
    console.error('Error deleting validation token:', error);
    throw error;
  }
}
