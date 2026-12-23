import type { APIRoute } from 'astro';
import {
  deleteDbProject,
  getDbProjectById,
  updateDbProject,
  type ProjectCategory,
  type ProjectCoverStyle,
  type ProjectStatus,
} from '@/server/store';
import { isAuthenticated, jsonResponse, unauthorizedResponse } from '@/server/auth';

export const GET: APIRoute = async ({ params, request, cookies }) => {
  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return jsonResponse({ ok: false, error: 'Invalid id' }, 400);
  }
  const project = getDbProjectById(id);
  if (!project) {
    return jsonResponse({ ok: false, error: 'Not found' }, 404);
  }
  if (project.publishStatus === 'draft' && !isAuthenticated(request, cookies)) {
    return unauthorizedResponse();
  }
  return jsonResponse({ ok: true, item: project });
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
  const updated = updateDbProject(id, {
    title: typeof body.title === 'string' ? body.title : undefined,
    titleEn:
      body.titleEn === null || typeof body.titleEn === 'string'
        ? (body.titleEn as string | null)
        : undefined,
    summary: typeof body.summary === 'string' ? body.summary : undefined,
    summaryEn:
      body.summaryEn === null || typeof body.summaryEn === 'string'
        ? (body.summaryEn as string | null)
        : undefined,
    content: typeof body.content === 'string' ? body.content : undefined,
    contentEn:
      body.contentEn === null || typeof body.contentEn === 'string'
        ? (body.contentEn as string | null)
        : undefined,
    year:
      typeof body.year === 'number' || typeof body.year === 'string'
        ? Number(body.year)
        : undefined,
    status: typeof body.status === 'string' ? (body.status as ProjectStatus) : undefined,
    category: typeof body.category === 'string' ? (body.category as ProjectCategory) : undefined,
    tags:
      Array.isArray(body.tags) || typeof body.tags === 'string'
        ? (body.tags as string[] | string)
        : undefined,
    featured: typeof body.featured === 'boolean' ? body.featured : undefined,
    role: typeof body.role === 'string' ? body.role : undefined,
    roleEn:
      body.roleEn === null || typeof body.roleEn === 'string'
        ? (body.roleEn as string | null)
        : undefined,
    stack:
      Array.isArray(body.stack) || typeof body.stack === 'string'
        ? (body.stack as string[] | string)
        : undefined,
    demoUrl:
      body.demoUrl === null || typeof body.demoUrl === 'string'
        ? (body.demoUrl as string | null)
        : undefined,
    repoUrl:
      body.repoUrl === null || typeof body.repoUrl === 'string'
        ? (body.repoUrl as string | null)
        : undefined,
    relatedPosts:
      Array.isArray(body.relatedPosts) || typeof body.relatedPosts === 'string'
        ? (body.relatedPosts as string[] | string)
        : undefined,
    coverStyle:
      typeof body.coverStyle === 'string' ? (body.coverStyle as ProjectCoverStyle) : undefined,
    coverImage:
      body.coverImage === null || typeof body.coverImage === 'string'
        ? (body.coverImage as string | null)
        : undefined,
    order:
      body.order === null || body.order === ''
        ? null
        : typeof body.order === 'number' || typeof body.order === 'string'
          ? Number(body.order)
          : undefined,
    publishStatus:
      body.publishStatus === 'draft' || body.publishStatus === 'published'
        ? body.publishStatus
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
  const deleted = deleteDbProject(id);
  if (!deleted) {
    return jsonResponse({ ok: false, error: 'Not found' }, 404);
  }
  return jsonResponse({ ok: true });
};
