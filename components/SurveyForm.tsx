'use client';

import { useState } from 'react';
import { EMP_ID_PATTERN, type Question, type SurveyType } from '@/lib/questions';
import { GRADE_LABEL, type Answer, type DomainScore, type Grade } from '@/lib/scoring';

type Result = {
  id: string;
  score: number;
  grade: Grade;
  domainScores: DomainScore[];
  failedIds: string[];
};

const OPTION_LABEL: Record<Answer, string> = {
  yes: '예',
  no: '아니오',
  na: '해당 없음',
};

type Props = {
  type: SurveyType;
  typeLabel: string;
  questions: Question[];
  departments: string[];
};

export default function SurveyForm({ type, typeLabel, questions, departments }: Props) {
  const [dept, setDept] = useState('');
  const [empId, setEmpId] = useState('');
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);

  const answeredCount = questions.filter((q) => answers[q.id] !== undefined).length;
  const empIdValid = EMP_ID_PATTERN.test(empId.trim());
  const ready = dept !== '' && empIdValid && answeredCount === questions.length;

  async function submit() {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, dept, empId: empId.trim(), answers }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? '제출에 실패했습니다.');
      setResult(data as Result);
      window.scrollTo({ top: 0 });
    } catch (e) {
      setError(e instanceof Error ? e.message : '오류가 발생했습니다.');
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    const failed = questions.filter((q) => result.failedIds.includes(q.id));
    return (
      <section>
        <div className="result-head">
          <div className={`score grade-${result.grade}`}>
            {result.score}
            <span>점</span>
          </div>
          <div>
            <p className="eyebrow">{typeLabel} 결과</p>
            <h1>{GRADE_LABEL[result.grade]}</h1>
            <p className="muted">응답이 집계되었습니다. 감사합니다.</p>
          </div>
        </div>

        <h2>분야별 점수</h2>
        <div className="bars">
          {result.domainScores.map((d) => (
            <div key={d.domain} className="bar-row">
              <span>{d.label}</span>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${d.score}%` }} />
              </div>
              <strong>{d.score}</strong>
            </div>
          ))}
        </div>

        <h2>개선이 필요한 항목</h2>
        {failed.length === 0 ? (
          <p className="card">모든 항목을 잘 지키고 있어요. 이 수준을 계속 유지해 주세요.</p>
        ) : (
          <ul className="fail-list">
            {failed.map((q) => (
              <li key={q.id}>
                <strong>{q.text}</strong>
                <p>{q.tip}</p>
              </li>
            ))}
          </ul>
        )}

        <div className="actions">
          <button type="button" onClick={() => window.print()}>
            결과 인쇄
          </button>
          <button
            type="button"
            onClick={() => {
              setResult(null);
              setAnswers({});
              setDept('');
              setEmpId('');
            }}
          >
            다시 점검
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="survey">
      <div>
        <h1>{typeLabel} 자가진단</h1>
        <p className="muted">각 문항에 예, 아니오, 해당 없음 중 하나를 골라 주세요.</p>
      </div>

      <div className="card identity">
        <label>
          사번
          <input
            type="text"
            value={empId}
            onChange={(e) => setEmpId(e.target.value)}
            placeholder="예: 20231234"
            inputMode="text"
            autoComplete="off"
            maxLength={20}
          />
          {empId !== '' && !empIdValid && (
            <span className="field-error">영문, 숫자, 하이픈만 쓸 수 있어요.</span>
          )}
        </label>
        <label>
          소속 부서
          <select value={dept} onChange={(e) => setDept(e.target.value)}>
            <option value="">부서를 선택하세요</option>
            {departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="progress">
        {answeredCount} / {questions.length} 문항 완료
      </div>

      {questions.map((q, index) => (
        <fieldset key={q.id} className="question">
          <legend>
            {index + 1}. {q.text}
          </legend>
          <div className="options">
            {(['yes', 'no', 'na'] as Answer[]).map((value) => (
              <label
                key={value}
                className={`opt ${answers[q.id] === value ? 'selected' : ''}`}
              >
                <input
                  type="radio"
                  name={q.id}
                  value={value}
                  checked={answers[q.id] === value}
                  onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: value }))}
                />
                {OPTION_LABEL[value]}
              </label>
            ))}
          </div>
        </fieldset>
      ))}

      {error && <p className="error">{error}</p>}

      <div className="actions">
        <button type="button" className="primary" disabled={!ready || submitting} onClick={submit}>
          {submitting ? '제출 중…' : '결과 보기'}
        </button>
      </div>
      <p className="hint" style={{ visibility: ready ? 'hidden' : 'visible' }}>
        사번과 부서를 입력하고 모든 문항에 답하면 결과를 볼 수 있어요.
      </p>
    </section>
  );
}
