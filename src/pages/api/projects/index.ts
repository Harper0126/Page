import type { APIRoute } from 'astro';
import {
  createDbProject,
  listDbProjects,
  type ProjectCategory,
  type ProjectCoverStyle,
  type ProjectStatus,
} from '@/server/store';
import { isAuthenticated, jsonResponse, unauthorizedResponse } from '@/server/auth';

export const GET: APIRoute = async ({ url, request, cookies }) => {
  const wantDrafts = url.searchParams.get('includeDrafts') === '1';
  const includeDrafts = wantDrafts && isAuthenticated(request, cookies);
  const items = listDbProjects({ includeDrafts });
  return jsonResponse({ ok: true, items });
};

export const POST: APIRoute = async ({ request, cookies }) => {
  if (!isAuthenticated(request, cookies)) {
    return unauthorizedResponse();
  }

  try {
    const body = (await request.json().catch(() => ({}))) as {
      slug?: string;
      title?: string;
      titleEn?: string | null;
      summary?: string;
      summaryEn?: string | null;
      content?: string;
      contentEn?: string | null;
      year?: number;
      status?: ProjectStatus;
      category?: ProjectCategory;
      tags?: string[] | string;
      featured?: boolean;
      role?: string;
      roleEn?: string | null;
      stack?: string[] | string;
      demoUrl?: string | null;
      repoUrl?: string | null;
      relatedPosts?: string[] | string;
      coverStyle?: ProjectCoverStyle;
      coverImage?: string | null;
      order?: number | null;
      publishStatus?: 'published' | 'draft';
      source?: string;
    };

    if (!body.title || !body.title.trim()) {
      return jsonResponse({ ok: false, error: 'Title is required' }, 400);
    }

    const project = createDbProject({
      slug: body.slug,
      title: body.title,
      titleEn: body.titleEn,
      summary: body.summary,
      summaryEn: body.summaryEn,
      content: body.content || '',
      contentEn: body.contentEn,
      year: body.year,
      status: body.status,
      category: body.category,
      tags: body.tags,
      featured: body.featured,
      role: body.role,
      roleEn: body.roleEn,
      stack: body.stack,
      demoUrl: body.demoUrl,
      repoUrl: body.repoUrl,
      relatedPosts: body.relatedPosts,
      coverStyle: body.coverStyle,
      coverImage: body.coverImage,
      order: body.order,
      publishStatus: body.publishStatus,
      source: body.source || 'web',
    });

    return jsonResponse({ ok: true, item: project }, 201);
  } catch (err) {
    return jsonResponse(
      { ok: false, error: err instanceof Error ? err.message : 'Create project failed' },
      500
    );
  }
};
