import { Pool, QueryResult } from 'pg';
import * as mockClient from './mock-client';

let pool: Pool | null = null;
let useMockDb = false;

function getPool(): Pool {
  if (!pool) {
    const databaseUrl = process.env.DATABASE_URL;
    const isDev = process.env.NODE_ENV === 'development';

    // Use mock database in development if DATABASE_URL is not configured or starts with 'mock:'
    if (isDev && (!databaseUrl || databaseUrl.startsWith('mock:'))) {
      useMockDb = true;
      console.warn('⚠️  Using MOCK database (development mode). Data is not persisted.');
      return null as any;
    }

    if (!databaseUrl) {
      throw new Error('DATABASE_URL environment variable is not set');
    }

    try {
      pool = new Pool({
        connectionString: databaseUrl,
      });

      // Test connection
      pool.on('error', (err) => {
        console.error('Database connection error:', err);
        if (process.env.NODE_ENV === 'development') {
          console.warn('Falling back to mock database');
          useMockDb = true;
        }
      });
    } catch (err) {
      if (process.env.NODE_ENV === 'development') {
        console.warn('Failed to connect to database, using mock:', err);
        useMockDb = true;
        return null as any;
      }
      throw err;
    }
  }
  return pool;
}

/**
 * Execute a parameterized SQL query
 * Uses the Micro ORM pattern (pure SQL, no heavy ORM)
 * Falls back to mock database in development if real database is unavailable
 */
export async function query<T = any>(
  text: string,
  values?: any[]
): Promise<QueryResult<T>> {
  // Use mock database in development
  if (useMockDb) {
    return mockClient.query<T>(text, values);
  }

  try {
    const pool = getPool();
    if (!pool) {
      // Pool creation failed, use mock
      useMockDb = true;
      return mockClient.query<T>(text, values);
    }
    return pool.query<T>(text, values);
  } catch (err) {
    // Connection failed, fall back to mock in development
    if (process.env.NODE_ENV === 'development') {
      console.warn('Database query failed, using mock:', err);
      useMockDb = true;
      return mockClient.query<T>(text, values);
    }
    throw err;
  }
}

/**
 * Close the database connection pool
 */
export async function closePool(): Promise<void> {
  if (useMockDb) {
    return mockClient.closePool();
  }
  if (pool) {
    await pool.end();
    pool = null;
  }
}

/**
 * Get a single connection from the pool for transactions
 */
export async function getConnection() {
  if (useMockDb) {
    return mockClient.getConnection();
  }
  const pool = getPool();
  return pool.connect();
}
