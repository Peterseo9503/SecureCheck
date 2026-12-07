'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import type { Stats } from '@/lib/stats';
import type { Submission } from '@/lib/store';
import { QUESTIONS } from '@/lib/questions';
import { GRADE_LABEL } from '@/lib/scoring';

export default function AdminDashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [subs, setSubs] = useState<Submission[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'it' | 'non-it'>('all');

  useEffect(() => {
    Promise.all([
      fetch('/api/admin/stats', { cache: 'no-store' }),
      fetch('/api/admin/submissions', { cache: 'no-store' }),
    ])
      .then(async ([statsRes, subsRes]) => {
        if (statsRes.status === 401 || subsRes.status === 401) {
          router.replace('/admin/login');
          return;
        }
        if (!statsRes.ok || !subsRes.ok) throw new Error('failed');
        setStats((await statsRes.json()) as Stats);
        const list = (await subsRes.json()) as Submission[];
        setSubs([...list].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)));
      })
      .catch(() => setError('데이터를 불러오지 못했습니다.'));
  }, [router]);

  async function logout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.replace('/admin/login');
  }

  if (error) return <p className="error">{error}</p>;
  if (!stats) return <p className="muted">불러오는 중…</p>;

  const it = stats.byType.it;
  const nonIt = stats.byType['non-it'];
  const domainLabels = Array.from(
    new Set([...it.domainAvg, ...nonIt.domainAvg].map((d) => d.label)),
  );
  const q = query.trim().toLowerCase();
  const filtered = subs.filter(
    (s) =>
      (typeFilter === 'all' || s.type === typeFilter) &&
      (q === '' || (s.empId ?? '').toLowerCase().includes(q) || s.dept.toLowerCase().includes(q)),
  );
  const questionText = (id: string) => QUESTIONS.find((x) => x.id === id)?.text ?? id;
  const pick = (list: { label: string; avg: number | null }[], label: string) =>
    list.find((d) => d.label === label)?.avg ?? null;

  return (
    <div>
      <div className="admin-head">
        <h1>관리자 대시보드</h1>
        <div className="actions" style={{ marginTop: 0 }}>
          <a className="button" href="/api/admin/submissions?format=csv">
            CSV 내려받기
          </a>
          <button type="button" onClick={logout}>
            로그아웃
          </button>
        </div>
      </div>

      <div className="stat-grid">
        <Stat label="전체 응답" value={`${stats.total}건`} />
        <Stat label="IT 직군 평균" value={fmt(it.avgScore)} />
        <Stat label="비IT 직군 평균" value={fmt(nonIt.avgScore)} />
        <Stat
          label="마지막 제출"
          value={stats.lastSubmittedAt ? new Date(stats.lastSubmittedAt).toLocaleString('ko-KR') : '-'}
        />
      </div>

      <Section title="개인별 응답 목록">
        <div className="filters">
          <input
            type="search"
            placeholder="사번 또는 부서로 검색"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value as typeof typeFilter)}>
            <option value="all">전체 직군</option>
            <option value="it">IT 직군</option>
            <option value="non-it">비IT 직군</option>
          </select>
          <span className="muted">{filtered.length}건</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>제출 시각</th>
                <th>사번</th>
                <th>부서</th>
                <th>직군</th>
                <th>점수</th>
                <th>등급</th>
                <th>미흡 문항</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="muted">
                    해당하는 응답이 없습니다.
                  </td>
                </tr>
              )}
              {filtered.map((s) => (
                <tr key={s.id}>
                  <td className="nowrap">{new Date(s.createdAt).toLocaleString('ko-KR')}</td>
                  <td className="nowrap">{s.empId || '-'}</td>
                  <td className="nowrap">{s.dept}</td>
                  <td className="nowrap">{s.type === 'it' ? 'IT' : '비IT'}</td>
                  <td className="nowrap">{s.score}점</td>
                  <td className="nowrap">
                    <span className={`badge badge-${s.grade}`}>{GRADE_LABEL[s.grade]}</span>
                  </td>
                  <td>
                    {s.failedIds.length === 0 ? (
                      <span className="muted">없음</span>
                    ) : (
                      <details>
                        <summary>{s.failedIds.length}개</summary>
                        <ul className="mini-list">
                          {s.failedIds.map((id) => (
                            <li key={id}>{questionText(id)}</li>
                          ))}
                        </ul>
                      </details>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="직군별 등급 분포">
        <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>직군</th>
              <th>응답 수</th>
              <th>{GRADE_LABEL.good}</th>
              <th>{GRADE_LABEL.warn}</th>
              <th>{GRADE_LABEL.risk}</th>
            </tr>
          </thead>
          <tbody>
            {(
              [
                { name: 'IT 직군', summary: it },
                { name: '비IT 직군', summary: nonIt },
              ]
            ).map(({ name, summary }) => (
              <tr key={name}>
                <td>{name}</td>
                <td>{summary.count}</td>
                <td>{summary.grades.good}</td>
                <td>{summary.grades.warn}</td>
                <td>{summary.grades.risk}</td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </Section>

      <Section title="분야별 평균 점수">
        <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>분야</th>
              <th>IT 직군</th>
              <th>비IT 직군</th>
            </tr>
          </thead>
          <tbody>
            {domainLabels.map((label) => (
              <tr key={label}>
                <td>{label}</td>
                <td>{fmt(pick(it.domainAvg, label))}</td>
                <td>{fmt(pick(nonIt.domainAvg, label))}</td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </Section>

      <Section title="부서별 응답 현황">
        <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>부서</th>
              <th>응답 수</th>
              <th>평균 점수</th>
            </tr>
          </thead>
          <tbody>
            {stats.byDept.length === 0 && (
              <tr>
                <td colSpan={3} className="muted">
                  아직 응답이 없습니다.
                </td>
              </tr>
            )}
            {stats.byDept.map((d) => (
              <tr key={d.dept}>
                <td>{d.dept}</td>
                <td>{d.count}</td>
                <td>{d.suppressed ? `비공개 (${stats.minGroupSize}명 미만)` : fmt(d.avgScore)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </Section>

      <Section title="자주 미흡한 문항 TOP 5">
        <div className="two-col">
          <TopFailed title="IT 직군" items={it.topFailed} />
          <TopFailed title="비IT 직군" items={nonIt.topFailed} />
        </div>
      </Section>

      <p className="note">
        부서별 평균은 {stats.minGroupSize}명 미만이면 숨깁니다. 사번이 담긴 개인별 응답은 관리자만 볼 수 있습니다.
      </p>
    </div>
  );
}

function fmt(value: number | null) {
  return value === null ? '-' : `${value}점`;
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat">
      <div className="label">{label}</div>
      <div className="value">{value}</div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="section">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

function TopFailed({
  title,
  items,
}: {
  title: string;
  items: { id: string; text: string; failRate: number | null; answered: number }[];
}) {
  return (
    <div className="card">
      <strong>{title}</strong>
      {items.length === 0 ? (
        <p className="muted">응답이 없습니다.</p>
      ) : (
        <ol style={{ paddingLeft: 20, marginBottom: 0 }}>
          {items.map((x) => (
            <li key={x.id} style={{ margin: '8px 0' }}>
              {x.text} <span className="muted">({x.failRate}% 미흡)</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
