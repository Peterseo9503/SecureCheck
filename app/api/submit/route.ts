import { NextResponse } from 'next/server';
import { DEPARTMENTS, getQuestions, isSurveyType, normalizeEmpId } from '@/lib/questions';
import { scoreAnswers, type Answer } from '@/lib/scoring';
import { addSubmission } from '@/lib/store';

export const dynamic = 'force-dynamic';

const bad = (message: string) => NextResponse.json({ error: message }, { status: 400 });

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return bad('잘못된 요청입니다.');
  }

  const { type, dept, empId: rawEmpId, answers } = (body ?? {}) as {
    type?: unknown;
    dept?: unknown;
    empId?: unknown;
    answers?: unknown;
  };

  if (!isSurveyType(type)) return bad('직군 유형이 올바르지 않습니다.');
  if (typeof dept !== 'string' || !(DEPARTMENTS as readonly string[]).includes(dept)) {
    return bad('부서를 선택해 주세요.');
  }
  const empId = normalizeEmpId(rawEmpId);
  if (!empId) return bad('사번을 올바르게 입력해 주세요. (영문, 숫자, 하이픈 1~20자)');
  if (!answers || typeof answers !== 'object') return bad('응답이 없습니다.');

  const raw = answers as Record<string, unknown>;
  const clean: Record<string, Answer> = {};
  for (const q of getQuestions(type)) {
    const value = raw[q.id];
    if (value !== 'yes' && value !== 'no' && value !== 'na') {
      return bad('모든 문항에 답해 주세요.');
    }
    clean[q.id] = value;
  }

  const result = scoreAnswers(type, clean);
  const record = await addSubmission({
    type,
    dept,
    empId,
    answers: clean,
    score: result.score,
    grade: result.grade,
    domainScores: result.domainScores,
    failedIds: result.failedIds,
  });

  return NextResponse.json({
    id: record.id,
    score: result.score,
    grade: result.grade,
    domainScores: result.domainScores,
    failedIds: result.failedIds,
  });
}
