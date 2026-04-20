/**
 * Mock Database Client for Local Testing
 * Used when DATABASE_URL is not available or connection fails
 * Allows UI testing without requiring a real database
 */

import { QueryResult } from 'pg';

interface MockQueryResult<T = any> extends QueryResult<T> {
  command: string;
  rowCount: number;
  oid: number;
  rows: T[];
  fields: any[];
}

// In-memory mock store for testing
const mockStore: { [key: string]: any[] } = {
  users: [],
  posts: [],
  albums: [],
  comments: [],
  sessions: [],
  forum_channels: [
    { id: '1', slug: 'general', name: 'General Discussion', description: 'General discussion and announcements' },
    { id: '2', slug: 'ideas', name: 'Ideas & Feature Requests', description: 'Share your ideas and request new features' },
    { id: '3', slug: 'support', name: 'Support & Help', description: 'Get help with issues and questions' },
    { id: '4', slug: 'off-topic', name: 'Off-Topic', description: 'Off-topic conversations and jokes' },
  ],
  forum_threads: [],
  forum_posts: [],
};

/**
 * Mock query function that simulates database behavior
 * Returns empty results without actually querying a database
 */
export async function query<T = any>(
  text: string,
  values?: any[]
): Promise<MockQueryResult<T>> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 50));

  console.log('[MOCK DB]', text.substring(0, 50) + '...', values);

  // Extract table name from query
  const tableMatch = text.match(/FROM\s+(\w+)|INTO\s+(\w+)|UPDATE\s+(\w+)/i);
  const tableName = (tableMatch?.[1] || tableMatch?.[2] || tableMatch?.[3] || '').toLowerCase();

  // Build mock response based on query type
  let rows: any[] = [];

  if (text.toUpperCase().includes('SELECT')) {
    // SELECT queries
    if (tableName in mockStore) {
      rows = mockStore[tableName] || [];

      // Handle WHERE clauses for basic filtering
      if (text.includes('WHERE') && values && values.length > 0) {
        // Very basic filtering - just return first matching or empty
        if (text.includes('id = $1')) {
          rows = rows.filter(r => r.id === values[0]);
        } else if (text.includes('email = $1')) {
          rows = rows.filter(r => r.email === values[0]);
        } else if (text.includes('slug = $1')) {
          rows = rows.filter(r => r.slug === values[0]);
        }
      }
    }
  } else if (text.toUpperCase().includes('INSERT')) {
    // INSERT queries
    const newRow = buildMockRow(text, values);
    if (tableName in mockStore) {
      mockStore[tableName].push(newRow);
      rows = [newRow];
    }
  } else if (text.toUpperCase().includes('UPDATE')) {
    // UPDATE queries
    if (tableName in mockStore) {
      rows = mockStore[tableName].slice(0, 1);
    }
  } else if (text.toUpperCase().includes('DELETE')) {
    // DELETE queries
    rows = [];
  } else if (text.toUpperCase().includes('CREATE')) {
    // CREATE TABLE queries
    rows = [];
  }

  return {
    command: text.substring(0, 10),
    rowCount: rows.length,
    oid: 0,
    rows: rows as T[],
    fields: [],
  };
}

/**
 * Build a mock row from INSERT query
 */
function buildMockRow(text: string, values?: any[]): any {
  const row: any = {
    id: Math.random().toString(36).substring(7),
    created_at: new Date(),
  };

  // Simple column extraction from INSERT statement
  const columnMatch = text.match(/\((.*?)\)\s*VALUES/i);
  if (columnMatch && values) {
    const columns = columnMatch[1].split(',').map(c => c.trim().toLowerCase());
    columns.forEach((col, idx) => {
      if (values[idx] !== undefined) {
        row[col] = values[idx];
      }
    });
  }

  return row;
}

/**
 * Close mock database connection (no-op)
 */
export async function closePool(): Promise<void> {
  console.log('[MOCK DB] Connection closed');
}

/**
 * Get a mock connection (no-op)
 */
export async function getConnection() {
  return {
    query: query,
    release: () => {},
  };
}
