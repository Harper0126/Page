import type { APIRoute } from 'astro';
import { randomBytes } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import exifr from 'exifr';
import { getUploadsDir } from '@/server/db';
import { recordMediaFile } from '@/server/store';
import { isAuthenticated, jsonResponse, unauthorizedResponse } from '@/server/auth';

const MAX_BYTES = 15 * 1024 * 1024;
const ALLOWED_TYPES: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/avif': '.avif',
};

function formatExifMeta(exif: Record<string, unknown> | null): {
  meta: string;
  takenDate: string;
} {
  const now = new Date();
  let takenDate = `${now.getUTCFullYear()}.${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
  if (!exif) return { meta: 'Photo', takenDate };

  const dateRaw = exif.DateTimeOriginal || exif.CreateDate;
  if (dateRaw instanceof Date && !Number.isNaN(dateRaw.getTime())) {
    takenDate = `${dateRaw.getFullYear()}.${String(dateRaw.getMonth() + 1).padStart(2, '0')}`;
  }

  const parts: string[] = [];
  const model = typeof exif.Model === 'string' ? exif.Model.trim() : '';
  const make = typeof exif.Make === 'string' ? exif.Make.trim() : '';
  if (model) {
    parts.push(make && !model.toLowerCase().includes(make.toLowerCase()) ? `${make} ${model}` : model);
  } else if (make) {
    parts.push(make);
  }

  if (typeof exif.FocalLength === 'number' && exif.FocalLength > 0) {
    parts.push(`${Math.round(exif.FocalLength)}mm`);
  }
  if (typeof exif.FNumber === 'number' && exif.FNumber > 0) {
    parts.push(`f/${exif.FNumber.toFixed(1).replace(/\.0$/, '')}`);
  }
  if (typeof exif.ISO === 'number' && exif.ISO > 0) {
    parts.push(`ISO ${exif.ISO}`);
  }

  return {
    meta: parts.length > 0 ? parts.join(' · ') : 'Photo',
    takenDate,
  };
}

export const POST: APIRoute = async ({ request, cookies }) => {
  if (!isAuthenticated(request, cookies)) {
    return unauthorizedResponse();
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return jsonResponse({ ok: false, error: 'Missing file field' }, 400);
    }

    const mimeType = (file.type || '').toLowerCase();
    const extFromMime = ALLOWED_TYPES[mimeType];
    if (!extFromMime) {
      return jsonResponse(
        { ok: false, error: 'Unsupported image format. Use JPEG, PNG, WebP, GIF, or AVIF.' },
        400
      );
    }

    if (file.size <= 0 || file.size > MAX_BYTES) {
      return jsonResponse(
        { ok: false, error: 'File must be between 1 byte and 15 MB.' },
        400
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    let exifData: Record<string, unknown> | null = null;
    try {
      const parsed = await exifr.parse(buffer, [
        'Make',
        'Model',
        'FocalLength',
        'FNumber',
        'ISO',
        'DateTimeOriginal',
        'CreateDate',
      ]);
      if (parsed && typeof parsed === 'object') {
        exifData = parsed as Record<string, unknown>;
      }
    } catch {
      exifData = null;
    }

    const { meta, takenDate } = formatExifMeta(exifData);
    const id = `${Date.now().toString(36)}-${randomBytes(5).toString('hex')}${extFromMime}`;
    const uploadsDir = getUploadsDir();
    await fs.writeFile(path.join(uploadsDir, id), buffer);

    recordMediaFile({
      id,
      filename: file.name || id,
      mimeType,
      size: buffer.byteLength,
      exifJson: exifData ? JSON.stringify({ meta, takenDate }) : null,
    });

    return jsonResponse(
      {
        ok: true,
        id,
        url: `/api/media/${id}`,
        meta,
        takenDate,
        mimeType,
        size: buffer.byteLength,
      },
      201
    );
  } catch (err) {
    return jsonResponse(
      { ok: false, error: err instanceof Error ? err.message : 'Upload failed' },
      500
    );
  }
};
