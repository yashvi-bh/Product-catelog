import { NextRequest, NextResponse } from 'next/server';

export function proxy(request: NextRequest) {
  const token =
    request.cookies.get('authToken')?.value ||
    request.headers.get('authorization')?.replace('Bearer ', '');

  const isLoginPage = request.nextUrl.pathname === '/admin/login';

  // Don't protect the login page itself
  if (isLoginPage) {
    return NextResponse.next();
  }

  const adminRoutes = request.nextUrl.pathname.startsWith('/admin');

  if (adminRoutes && !token) {
    return NextResponse.redirect(new URL('/admin/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
