import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE, expectedSessionToken } from './lib/session';

// 관리자 페이지와 관리자 API를 보호합니다. 로그인 페이지만 예외입니다.
export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
};

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname === '/admin/login' || pathname === '/api/admin/login') {
    return NextResponse.next();
  }

  const expected = await expectedSessionToken();
  const cookie = req.cookies.get(SESSION_COOKIE)?.value;

  if (expected && cookie === expected) {
    return NextResponse.next();
  }

  if (pathname.startsWith('/api/')) {
    return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  }

  const url = req.nextUrl.clone();
  url.pathname = '/admin/login';
  return NextResponse.redirect(url);
}
