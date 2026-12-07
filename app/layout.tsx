import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
  title: '보안 자가진단',
  description: '직군별 보안 자가진단 서비스',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <header className="topbar">
          <Link href="/" className="brand">
            보안 자가진단
          </Link>
          <Link href="/admin" className="nav-link" prefetch={false}>
            관리자
          </Link>
        </header>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
