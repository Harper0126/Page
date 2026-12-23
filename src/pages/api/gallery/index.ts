import type { APIRoute } from 'astro';
import { createDbGalleryItem, listDbGallery } from '@/server/store';
import { isAuthenticated, jsonResponse, unauthorizedResponse } from '@/server/auth';
import type { GalleryCategory } from '@/data/gallery';

export const GET: APIRoute = async () => {
  const items = listDbGallery();
  return jsonResponse({ ok: true, items });
};

export const POST: APIRoute = async ({ request, cookies }) => {
  if (!isAuthenticated(request, cookies)) {
    return unauthorizedResponse();
  }

  try {
    const body = (await request.json().catch(() => ({}))) as {
      src?: string;
      titleZh?: string;
      titleEn?: string;
      captionZh?: string;
      captionEn?: string;
      category?: GalleryCategory;
      locationZh?: string;
      locationEn?: string;
      meta?: string;
      takenDate?: string;
      source?: string;
    };

    if (!body.src || !body.src.trim()) {
      return jsonResponse({ ok: false, error: 'Image src is required' }, 400);
    }
    if (!body.titleZh || !body.titleZh.trim()) {
      return jsonResponse({ ok: false, error: 'Title is required' }, 400);
    }

    const item = createDbGalleryItem({
      src: body.src,
      titleZh: body.titleZh,
      titleEn: body.titleEn,
      captionZh: body.captionZh,
      captionEn: body.captionEn,
      category: body.category,
      locationZh: body.locationZh,
      locationEn: body.locationEn,
      meta: body.meta,
      takenDate: body.takenDate,
      source: body.source || 'web',
    });

    return jsonResponse({ ok: true, item }, 201);
  } catch (err) {
    return jsonResponse(
      { ok: false, error: err instanceof Error ? err.message : 'Create gallery failed' },
      500
    );
  }
};
