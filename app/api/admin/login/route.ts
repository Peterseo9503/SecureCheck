import { NextResponse } from 'next/server';
import { SESSION_COOKIE, expectedSessionToken } from '@/lib/session';

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { password?: unknown };
  const real = process.env.ADMIN_PASSWORD;

  if (!real || typeof body.password !== 'string' || body.password !== real) {
    return NextResponse.json({ error: '비밀번호가 올바르지 않습니다.' }, { status: 401 });
  }

  const token = await expectedSessionToken();
  if (!token) return NextResponse.json({ error: '서버 설정 오류' }, { status: 500 });

  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 8, // 8시간
  });
  return res;
}
