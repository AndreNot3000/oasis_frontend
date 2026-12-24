import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { MAINTENANCE_MODE } from './lib/maintenance';

const BYPASS_PREFIXES = [
  '/admin',
  '/maintenance',
  '/api',
  '/_next',
  '/images',
  '/videos',
];

const BYPASS_EXACT = new Set([
  '/logo.png',
  '/icon.png',
  '/apple-icon.png',
  '/favicon.ico',
  '/robots.txt',
  '/sitemap.xml',
]);

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!MAINTENANCE_MODE) {
    if (pathname === '/maintenance') {
      return NextResponse.redirect(new URL('/', request.url));
    }
    return NextResponse.next();
  }

  if (
    BYPASS_EXACT.has(pathname) ||
    BYPASS_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)) ||
    /\.[a-z0-9]+$/i.test(pathname)
  ) {
    return NextResponse.next();
  }

  const res = NextResponse.rewrite(new URL('/maintenance', request.url));
  res.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
  return res;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image).*)'],
};
