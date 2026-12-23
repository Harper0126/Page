import type { APIRoute } from 'astro';
import {
  getApiTokenPreview,
  isAuthenticated,
  isUsingDefaultCredentials,
  jsonResponse,
} from '@/server/auth';

export const GET: APIRoute = async ({ request, cookies }) => {
  const authenticated = isAuthenticated(request, cookies);
  return jsonResponse({
    authenticated,
    usingDefaultCredentials: isUsingDefaultCredentials(),
    apiTokenPreview: authenticated ? getApiTokenPreview() : undefined,
    wechatConfigured: Boolean(
      process.env.WECHAT_APPID &&
        process.env.WECHAT_SECRET &&
        process.env.WECHAT_OWNER_OPENID
    ),
  });
};
