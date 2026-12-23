import type { APIRoute } from 'astro';
import { jsonResponse, signToken } from '@/server/auth';

export const POST: APIRoute = async ({ request }) => {
  const appId = process.env.WECHAT_APPID;
  const secret = process.env.WECHAT_SECRET;
  const ownerOpenId = process.env.WECHAT_OWNER_OPENID;

  if (!appId || !secret || !ownerOpenId) {
    return jsonResponse(
      {
        ok: false,
        error:
          'WeChat Mini Program env vars (WECHAT_APPID, WECHAT_SECRET, WECHAT_OWNER_OPENID) are not configured yet.',
      },
      501
    );
  }

  const body = (await request.json().catch(() => ({}))) as { code?: string };
  const code = String(body.code || '').trim();
  if (!code) {
    return jsonResponse({ ok: false, error: 'Missing wx.login() code' }, 400);
  }

  try {
    const url = new URL('https://api.weixin.qq.com/sns/jscode2session');
    url.searchParams.set('appid', appId);
    url.searchParams.set('secret', secret);
    url.searchParams.set('js_code', code);
    url.searchParams.set('grant_type', 'authorization_code');

    const res = await fetch(url);
    const data = (await res.json()) as {
      openid?: string;
      errcode?: number;
      errmsg?: string;
    };

    if (!data.openid) {
      return jsonResponse(
        { ok: false, error: data.errmsg || 'WeChat code exchange failed' },
        401
      );
    }

    if (data.openid !== ownerOpenId) {
      return jsonResponse(
        { ok: false, error: 'This WeChat account is not authorized.' },
        403
      );
    }

    const token = signToken({
      sub: data.openid,
      via: 'wechat',
      exp: Date.now() + 1000 * 60 * 60 * 24 * 30,
    });

    return jsonResponse({ ok: true, token });
  } catch (err) {
    return jsonResponse(
      { ok: false, error: err instanceof Error ? err.message : 'WeChat auth error' },
      502
    );
  }
};
