import type { APIRoute } from 'astro';
import { clearSessionCookie, jsonResponse } from '@/server/auth';

export const POST: APIRoute = async ({ cookies }) => {
  clearSessionCookie(cookies);
  return jsonResponse({ ok: true });
};
