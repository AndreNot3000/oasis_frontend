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
      const homeUrl = request.nextUrl.clone();
      homeUrl.pathname = '/';
      homeUrl.search = '';
      return NextResponse.redirect(homeUrl);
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

  // Ensure internal rewrite never hits https://localhost (Caddy sets X-Forwarded-Proto: https)
  const maintenanceUrl = request.nextUrl.clone();
  maintenanceUrl.pathname = '/maintenance';
  maintenanceUrl.search = '';
  if (maintenanceUrl.hostname === 'localhost' || maintenanceUrl.hostname === '127.0.0.1') {
    maintenanceUrl.protocol = 'http:';
  }

  const res = NextResponse.rewrite(maintenanceUrl);
  res.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
  return res;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image).*)'],
};
