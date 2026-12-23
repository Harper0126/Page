import { createHmac, timingSafeEqual } from 'node:crypto';
import type { AstroCookies } from 'astro';

const COOKIE_NAME = 'folio_session';
const DEFAULT_PASSWORD = 'folio-admin-2026';
const DEFAULT_API_TOKEN = 'folio-dev-token';
const DEFAULT_SECRET = 'folio-dev-secret-change-me';

export interface AuthPayload {
  sub: string;
  via: 'password' | 'wechat';
  exp: number;
}

export function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || DEFAULT_PASSWORD;
}

export function getApiToken(): string {
  return process.env.API_TOKEN || DEFAULT_API_TOKEN;
}

function getAuthSecret(): string {
  return process.env.AUTH_SECRET || DEFAULT_SECRET;
}

export function isUsingDefaultCredentials(): boolean {
  return (
    !process.env.ADMIN_PASSWORD ||
    !process.env.API_TOKEN ||
    !process.env.AUTH_SECRET
  );
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

function base64UrlEncode(input: string): string {
  return Buffer.from(input, 'utf8').toString('base64url');
}

function base64UrlDecode(input: string): string {
  return Buffer.from(input, 'base64url').toString('utf8');
}

function hmacSign(data: string): string {
  return createHmac('sha256', getAuthSecret()).update(data).digest('base64url');
}

export function signToken(payload: AuthPayload): string {
  const body = base64UrlEncode(JSON.stringify(payload));
  const sig = hmacSign(body);
  return `${body}.${sig}`;
}

export function verifyToken(token: string | undefined | null): AuthPayload | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expectedSig = hmacSign(body);
  if (!safeEqual(sig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(base64UrlDecode(body)) as AuthPayload;
    if (!parsed || typeof parsed.exp !== 'number' || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function verifyPassword(input: string): boolean {
  if (!input) return false;
  return safeEqual(input, getAdminPassword());
}

export function extractBearerToken(request: Request): string | null {
  const header = request.headers.get('authorization');
  if (!header) return null;
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : null;
}

export function isAuthenticated(request: Request, cookies: AstroCookies): boolean {
  const bearer = extractBearerToken(request);
  if (bearer) {
    if (safeEqual(bearer, getApiToken())) return true;
    if (verifyToken(bearer)) return true;
  }
  const cookieVal = cookies.get(COOKIE_NAME)?.value;
  if (verifyToken(cookieVal)) return true;
  return false;
}

export function setSessionCookie(cookies: AstroCookies, token: string): void {
  cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
    secure: process.env.COOKIE_SECURE === 'true',
  });
}

export function clearSessionCookie(cookies: AstroCookies): void {
  cookies.delete(COOKIE_NAME, { path: '/' });
}

export function unauthorizedResponse(): Response {
  return new Response(
    JSON.stringify({ ok: false, error: 'Unauthorized' }),
    {
      status: 401,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    }
  );
}

export function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

export function getApiTokenPreview(): string {
  const tok = getApiToken();
  if (tok.length <= 8) return `${tok.slice(0, 2)}••••`;
  return `${tok.slice(0, 4)}••••${tok.slice(-4)}`;
}
