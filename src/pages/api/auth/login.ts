import type { APIRoute } from 'astro';
import {
  jsonResponse,
  setSessionCookie,
  signToken,
  verifyPassword,
} from '@/server/auth';

export const POST: APIRoute = async ({ request, cookies }) => {
  try {
    const body = (await request.json().catch(() => ({}))) as { password?: string };
    const password = String(body.password || '');

    if (!verifyPassword(password)) {
      return jsonResponse({ ok: false, error: '密码不正确' }, 401);
    }

    const token = signToken({
      sub: 'owner',
      via: 'password',
      exp: Date.now() + 1000 * 60 * 60 * 24 * 30,
    });

    setSessionCookie(cookies, token);
    return jsonResponse({ ok: true, token });
  } catch (err) {
    return jsonResponse(
      { ok: false, error: err instanceof Error ? err.message : 'Login failed' },
      500
    );
  }
};
