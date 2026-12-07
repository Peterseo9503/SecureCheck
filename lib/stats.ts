// 관리자 집계. 개인 단위가 아니라 직군·부서·분야·문항 단위로만 계산합니다.

import { DOMAIN_LABEL, QUESTIONS, type Domain, type SurveyType } from './questions';
import type { Grade } from './scoring';
import type { Submission } from './store';

// 응답자가 이 수보다 적은 부서는 평균을 숨깁니다 (개인 추정 방지).
export const MIN_GROUP_SIZE = 5;

const average = (values: number[]): number | null =>
  values.length === 0 ? null : Math.round(values.reduce((a, b) => a + b, 0) / values.length);

function summarize(subs: Submission[]) {
  const grades: Record<Grade, number> = { good: 0, warn: 0, risk: 0 };
  const domainValues = new Map<Domain, number[]>();

  for (const s of subs) {
    grades[s.grade] += 1;
    for (const d of s.domainScores) {
      const list = domainValues.get(d.domain) ?? [];
      list.push(d.score);
      domainValues.set(d.domain, list);
    }
  }

  const domainAvg = (Object.keys(DOMAIN_LABEL) as Domain[])
    .filter((d) => domainValues.has(d))
    .map((d) => ({
      domain: d,
      label: DOMAIN_LABEL[d],
      avg: average(domainValues.get(d) ?? []),
    }));

  const topFailed = QUESTIONS.map((q) => {
    let answered = 0;
    let no = 0;
    for (const s of subs) {
      const a = s.answers[q.id];
      if (a === 'yes' || a === 'no') {
        answered += 1;
        if (a === 'no') no += 1;
      }
    }
    return {
      id: q.id,
      text: q.text,
      answered,
      failRate: answered === 0 ? null : Math.round((no / answered) * 100),
    };
  })
    .filter((x) => x.answered > 0)
    .sort((a, b) => (b.failRate ?? 0) - (a.failRate ?? 0))
    .slice(0, 5);

  return {
    count: subs.length,
    avgScore: average(subs.map((s) => s.score)),
    grades,
    domainAvg,
    topFailed,
  };
}

export function computeStats(subs: Submission[]) {
  const deptMap = new Map<string, Submission[]>();
  for (const s of subs) {
    const list = deptMap.get(s.dept) ?? [];
    list.push(s);
    deptMap.set(s.dept, list);
  }

  const byDept = [...deptMap.entries()]
    .map(([dept, list]) => {
      const suppressed = list.length < MIN_GROUP_SIZE;
      return {
        dept,
        count: list.length,
        suppressed,
        avgScore: suppressed ? null : average(list.map((s) => s.score)),
      };
    })
    .sort((a, b) => b.count - a.count);

  const lastSubmittedAt = subs.reduce<string | null>(
    (latest, s) => (latest === null || s.createdAt > latest ? s.createdAt : latest),
    null,
  );

  const types: SurveyType[] = ['it', 'non-it'];
  const byType = Object.fromEntries(
    types.map((t) => [t, summarize(subs.filter((s) => s.type === t))]),
  ) as Record<SurveyType, ReturnType<typeof summarize>>;

  return {
    total: subs.length,
    lastSubmittedAt,
    minGroupSize: MIN_GROUP_SIZE,
    byType,
    byDept,
  };
}

export type Stats = ReturnType<typeof computeStats>;
