'use client';

import { useState, type FormEvent } from 'react';

export default function AdminLoginPage() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    setBusy(false);
    if (res.ok) {
      // 전체 새로고침으로 이동해야 로그인 전 캐시된 리다이렉트를 타지 않습니다.
      window.location.assign('/admin');
    } else {
      setError('비밀번호가 올바르지 않습니다.');
    }
  }

  return (
    <section style={{ maxWidth: 360, margin: '48px auto' }}>
      <h1>관리자 로그인</h1>
      <form className="card survey" onSubmit={onSubmit}>
        <label>
          비밀번호
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
            
          />
        </label>
        {error && <p className="error">{error}</p>}
        <div className="actions">
          <button type="submit" className="primary" disabled={busy}>
            {busy ? '확인 중…' : '로그인'}
          </button>
        </div>
      </form>
    </section>
  );
}
