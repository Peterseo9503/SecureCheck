import { DOMAIN_LABEL, getQuestions, type Domain, type SurveyType } from './questions';

export type Answer = 'yes' | 'no' | 'na';
export type Grade = 'good' | 'warn' | 'risk';

export const GRADE_LABEL: Record<Grade, string> = {
  good: '양호',
  warn: '주의',
  risk: '취약',
};

export type DomainScore = {
  domain: Domain;
  label: string;
  score: number;
};

export type ScoreResult = {
  score: number;
  grade: Grade;
  domainScores: DomainScore[];
  failedIds: string[];
};

export function gradeOf(score: number): Grade {
  if (score >= 90) return 'good';
  if (score >= 70) return 'warn';
  return 'risk';
}

// 해당 없음(na)은 점수 계산에서 제외합니다.
export function scoreAnswers(type: SurveyType, answers: Record<string, Answer>): ScoreResult {
  let earned = 0;
  let max = 0;
  const perDomain = new Map<Domain, { earned: number; max: number }>();
  const failedIds: string[] = [];

  for (const q of getQuestions(type)) {
    const answer = answers[q.id];
    if (answer === undefined || answer === 'na') continue;

    max += q.weight;
    const bucket = perDomain.get(q.domain) ?? { earned: 0, max: 0 };
    bucket.max += q.weight;

    if (answer === 'yes') {
      earned += q.weight;
      bucket.earned += q.weight;
    } else {
      failedIds.push(q.id);
    }
    perDomain.set(q.domain, bucket);
  }

  const score = max === 0 ? 0 : Math.round((earned / max) * 100);
  const domainScores: DomainScore[] = [...perDomain.entries()].map(([domain, v]) => ({
    domain,
    label: DOMAIN_LABEL[domain],
    score: v.max === 0 ? 0 : Math.round((v.earned / v.max) * 100),
  }));

  return { score, grade: gradeOf(score), domainScores, failedIds };
}
