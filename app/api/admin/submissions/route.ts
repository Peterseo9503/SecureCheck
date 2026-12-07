import { NextResponse } from 'next/server';
import { QUESTIONS } from '@/lib/questions';
import { GRADE_LABEL } from '@/lib/scoring';
import { listSubmissions } from '@/lib/store';

export const dynamic = 'force-dynamic';

const escapeCsv = (value: unknown) => `"${String(value ?? '').replace(/"/g, '""')}"`;

export async function GET(req: Request) {
  const subs = await listSubmissions();
  const format = new URL(req.url).searchParams.get('format');

  if (format !== 'csv') {
    return NextResponse.json(subs);
  }

  const questionText = (id: string) => QUESTIONS.find((q) => q.id === id)?.text ?? id;
  const header = ['id', '제출시각', '직군', '부서', '사번', '점수', '등급', '미흡 문항'];
  const rows = subs.map((s) => [
    s.id,
    s.createdAt,
    s.type === 'it' ? 'IT' : '비IT',
    s.dept,
    s.empId ?? '',
    s.score,
    GRADE_LABEL[s.grade],
    s.failedIds.map(questionText).join(' / '),
  ]);

  // BOM을 붙여야 엑셀에서 한글이 깨지지 않습니다.
  const csv = '﻿' + [header, ...rows].map((r) => r.map(escapeCsv).join(',')).join('\r\n');

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="selfcheck-submissions.csv"',
    },
  });
}
