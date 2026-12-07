// 관리자 세션 토큰. ADMIN_PASSWORD로부터 HMAC을 만들어 쿠키 값으로 씁니다.
// Edge(middleware)와 Node 모두에서 동작하도록 Web Crypto만 사용합니다.
// 비밀번호를 바꾸면 기존 세션이 자동으로 무효화됩니다.

export const SESSION_COOKIE = 'admin_session';

const encoder = new TextEncoder();

export async function expectedSessionToken(): Promise<string | null> {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return null;

  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode('admin-session-v1'));
  return Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}
