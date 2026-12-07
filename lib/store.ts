// 응답 저장소. 지금은 JSON 파일을 사용합니다 (설치 없이 바로 동작).
// 운영 환경에서는 PostgreSQL 등 DB로 교체하는 것을 권장합니다.
// 이 파일을 교체해도 다른 코드(API, 집계)는 그대로 두면 됩니다.

import { promises as fs } from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
import type { SurveyType } from './questions';
import type { Answer, DomainScore, Grade } from './scoring';

export type Submission = {
  id: string;
  createdAt: string; // ISO 시각
  type: SurveyType;
  dept: string;
  empId: string; // 사번
  answers: Record<string, Answer>;
  score: number;
  grade: Grade;
  domainScores: DomainScore[];
  failedIds: string[];
};

const FILE = process.env.DATA_FILE ?? path.join(process.cwd(), 'data', 'submissions.json');

// 동시에 쓰기가 겹치지 않도록 순서대로 처리합니다.
let queue: Promise<unknown> = Promise.resolve();
function serialize<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(() => task(), () => task());
  queue = run.catch(() => undefined);
  return run;
}

async function readAll(): Promise<Submission[]> {
  try {
    const raw = await fs.readFile(FILE, 'utf8');
    return JSON.parse(raw) as Submission[];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw error;
  }
}

async function writeAll(items: Submission[]): Promise<void> {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  const tmp = `${FILE}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(items), 'utf8');
  await fs.rename(tmp, FILE);
}

export function addSubmission(input: Omit<Submission, 'id' | 'createdAt'>): Promise<Submission> {
  return serialize(async () => {
    const all = await readAll();
    const record: Submission = { ...input, id: randomUUID(), createdAt: new Date().toISOString() };
    all.push(record);
    await writeAll(all);
    return record;
  });
}

export function listSubmissions(): Promise<Submission[]> {
  return serialize(readAll);
}
