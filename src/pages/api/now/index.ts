import type { APIRoute } from 'astro';
import { createDbNowUpdate, listDbNowUpdates } from '@/server/store';
import { isAuthenticated, jsonResponse, unauthorizedResponse } from '@/server/auth';

export const GET: APIRoute = async () => {
  const items = listDbNowUpdates(30);
  return jsonResponse({ ok: true, items });
};

export const POST: APIRoute = async ({ request, cookies }) => {
  if (!isAuthenticated(request, cookies)) {
    return unauthorizedResponse();
  }

  try {
    const body = (await request.json().catch(() => ({}))) as {
      contentZh?: string;
      contentEn?: string;
      location?: string;
      mood?: string;
      source?: string;
    };

    if (!body.contentZh || !body.contentZh.trim()) {
      return jsonResponse({ ok: false, error: 'Content is required' }, 400);
    }

    const item = createDbNowUpdate({
      contentZh: body.contentZh,
      contentEn: body.contentEn,
      location: body.location,
      mood: body.mood,
      source: body.source || 'web',
    });

    return jsonResponse({ ok: true, item }, 201);
  } catch (err) {
    return jsonResponse(
      { ok: false, error: err instanceof Error ? err.message : 'Create now update failed' },
      500
    );
  }
};
