import type { APIRoute } from 'astro';
import { createDbPost, listDbPosts } from '@/server/store';
import { isAuthenticated, jsonResponse, unauthorizedResponse } from '@/server/auth';

export const GET: APIRoute = async ({ url, request, cookies }) => {
  const wantDrafts = url.searchParams.get('includeDrafts') === '1';
  const includeDrafts = wantDrafts && isAuthenticated(request, cookies);
  const items = listDbPosts({ includeDrafts });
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
      titleEn?: string;
      summary?: string;
      summaryEn?: string;
      content?: string;
      contentEn?: string;
      tags?: string[] | string;
      relatedProject?: string | null;
      coverImage?: string | null;
      status?: 'published' | 'draft';
      source?: string;
      publishedAt?: string;
    };

    if (!body.title || !body.title.trim()) {
      return jsonResponse({ ok: false, error: 'Title is required' }, 400);
    }

    const post = createDbPost({
      slug: body.slug,
      title: body.title,
      titleEn: body.titleEn,
      summary: body.summary,
      summaryEn: body.summaryEn,
      content: body.content || '',
      contentEn: body.contentEn,
      tags: body.tags,
      relatedProject: body.relatedProject,
      coverImage: body.coverImage,
      status: body.status,
      source: body.source || 'web',
      publishedAt: body.publishedAt,
    });

    return jsonResponse({ ok: true, item: post }, 201);
  } catch (err) {
    return jsonResponse(
      { ok: false, error: err instanceof Error ? err.message : 'Create post failed' },
      500
    );
  }
};
