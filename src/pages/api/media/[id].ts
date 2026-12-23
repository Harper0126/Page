import type { APIRoute } from 'astro';
import fs from 'node:fs/promises';
import path from 'node:path';
import { getUploadsDir } from '@/server/db';
import { getMediaFile } from '@/server/store';

const MIME_BY_EXT: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
};

export const GET: APIRoute = async ({ params }) => {
  const id = params.id || '';
  if (!/^[a-zA-Z0-9._-]+$/.test(id) || id.includes('..')) {
    return new Response('Invalid media id', { status: 400 });
  }

  const filePath = path.join(getUploadsDir(), id);
  try {
    const buffer = await fs.readFile(filePath);
    const meta = getMediaFile(id);
    const ext = path.extname(id).toLowerCase();
    const contentType = meta?.mimeType || MIME_BY_EXT[ext] || 'application/octet-stream';

    return new Response(buffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
};
