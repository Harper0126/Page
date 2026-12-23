import type { APIRoute } from 'astro';
import { getDb } from '@/server/db';
import { jsonResponse } from '@/server/auth';

export const GET: APIRoute = async () => {
  try {
    const db = getDb();
    db.prepare('SELECT 1').get();
    return jsonResponse({
      ok: true,
      db: 'sqlite',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return jsonResponse(
      { ok: false, error: err instanceof Error ? err.message : 'Database error' },
      500
    );
  }
};
