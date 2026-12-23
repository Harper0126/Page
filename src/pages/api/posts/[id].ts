import type { APIRoute } from 'astro';
import { deleteDbPost, getDbPostById, updateDbPost } from '@/server/store';
import { isAuthenticated, jsonResponse, unauthorizedResponse } from '@/server/auth';

export const GET: APIRoute = async ({ params, request, cookies }) => {
  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return jsonResponse({ ok: false, error: 'Invalid id' }, 400);
  }
  const post = getDbPostById(id);
  if (!post) {
    return jsonResponse({ ok: false, error: 'Not found' }, 404);
  }
  if (post.status === 'draft' && !isAuthenticated(request, cookies)) {
    return unauthorizedResponse();
  }
  return jsonResponse({ ok: true, item: post });
};

export const PATCH: APIRoute = async ({ params, request, cookies }) => {
  if (!isAuthenticated(request, cookies)) {
    return unauthorizedResponse();
  }
  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return jsonResponse({ ok: false, error: 'Invalid id' }, 400);
  }

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const updated = updateDbPost(id, {
    title: typeof body.title === 'string' ? body.title : undefined,
    titleEn: typeof body.titleEn === 'string' ? body.titleEn : undefined,
    summary: typeof body.summary === 'string' ? body.summary : undefined,
    summaryEn: typeof body.summaryEn === 'string' ? body.summaryEn : undefined,
    content: typeof body.content === 'string' ? body.content : undefined,
    contentEn: typeof body.contentEn === 'string' ? body.contentEn : undefined,
    tags:
      Array.isArray(body.tags) || typeof body.tags === 'string'
        ? (body.tags as string[] | string)
        : undefined,
    relatedProject:
      body.relatedProject === null || typeof body.relatedProject === 'string'
        ? (body.relatedProject as string | null)
        : undefined,
    coverImage:
      body.coverImage === null || typeof body.coverImage === 'string'
        ? (body.coverImage as string | null)
        : undefined,
    status:
      body.status === 'draft' || body.status === 'published'
        ? body.status
        : undefined,
  });

  if (!updated) {
    return jsonResponse({ ok: false, error: 'Not found' }, 404);
  }
  return jsonResponse({ ok: true, item: updated });
};

export const DELETE: APIRoute = async ({ params, request, cookies }) => {
  if (!isAuthenticated(request, cookies)) {
    return unauthorizedResponse();
  }
  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return jsonResponse({ ok: false, error: 'Invalid id' }, 400);
  }
  const deleted = deleteDbPost(id);
  if (!deleted) {
    return jsonResponse({ ok: false, error: 'Not found' }, 404);
  }
  return jsonResponse({ ok: true });
};
