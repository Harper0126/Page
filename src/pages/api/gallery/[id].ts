import type { APIRoute } from 'astro';
import { deleteDbGalleryItem } from '@/server/store';
import { isAuthenticated, jsonResponse, unauthorizedResponse } from '@/server/auth';

export const DELETE: APIRoute = async ({ params, request, cookies }) => {
  if (!isAuthenticated(request, cookies)) {
    return unauthorizedResponse();
  }
  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return jsonResponse({ ok: false, error: 'Invalid id' }, 400);
  }
  const deleted = deleteDbGalleryItem(id);
  if (!deleted) {
    return jsonResponse({ ok: false, error: 'Not found' }, 404);
  }
  return jsonResponse({ ok: true });
};
