# SecureCheck · 보안 자가진단 웹서비스

임직원이 스스로 보안 수준을 점검하고, 보안팀은 그 결과를 한곳에서 모아 보는 사내 보안 자가진단 서비스입니다.

## 개요

해킹과 정보 유출 사고가 빈번한 요즘, 보안 사고의 상당수는 비밀번호 재사용, 피싱 메일 열람, 자리 비움 시 화면 미잠금 같은 **개인의 작은 습관**에서 시작됩니다. 보안 장비만으로는 이런 내부 위험을 막기 어렵습니다.

SecureCheck는 두 가지를 목표로 합니다.

1. **자가보안진단으로 내부 보안을 든든하게**
   임직원이 직군에 맞는 문항에 답하면 점수, 등급, 분야별 점수와 함께 미흡한 항목의 개선 방법을 바로 보여 줍니다. 진단을 하는 것만으로 스스로 보안 습관을 돌아보게 됩니다.

2. **진단 결과를 모아 보안팀의 업무 효율을 높이기**
   흩어진 설문지나 엑셀 취합 없이, 모든 응답이 자동으로 채점되어 관리자 화면에 모입니다. 보안팀은 부서별 현황, 자주 미흡한 문항, 개인별 결과를 바로 보고 교육과 조치 우선순위를 정할 수 있습니다.

## 주요 기능

### 사용자 화면
- 직군 선택: **IT 직군**(서버, 계정, 백업, 개발 보안)과 **비IT 직군**(문서, 메일, 개인정보, 자리 관리)
- 사번과 소속 부서 입력 후 문항별로 예 / 아니오 / 해당 없음 응답
- 결과 화면: 100점 만점 점수, 등급(양호 · 주의 · 취약), 분야별 점수, 미흡 항목별 개선 방법, 결과 인쇄

### 관리자 화면 (`/admin`)
- 비밀번호 로그인 후 접근
- 개인별 응답 목록: 사번 · 부서 검색, 직군 필터, 미흡 문항 펼쳐 보기
- 직군별 등급 분포, 분야별 평균 점수
- 부서별 응답 현황 (응답자가 적은 부서는 평균 비공개)
- 자주 미흡한 문항 TOP 5
- CSV 내려받기 (엑셀에서 바로 열림)

## 기술 스택

| 구분 | 사용 기술 | 설명 |
|---|---|---|
| 프레임워크 | **Next.js 14** (App Router) | 화면과 API를 하나의 프로젝트로 만들 수 있는 React 기반 웹 프레임워크 |
| UI | **React 18** | 문항 입력, 결과 화면, 관리자 대시보드를 컴포넌트로 구성 |
| 언어 | **TypeScript** | 문항, 채점, 응답 데이터의 형식을 코드로 검사해 오류를 줄임 |
| 스타일 | 순수 CSS | 별도 라이브러리 없이 가볍게, PC와 모바일 모두 대응 |
| 서버 API | Next.js Route Handlers | 응답 제출과 채점, 관리자 로그인, 집계, CSV 제공 |
| 인증 | 미들웨어 + HMAC 세션 쿠키 | `/admin`, `/api/admin` 경로를 로그인한 관리자만 접근하도록 보호 |
| 저장소 | JSON 파일 | 설치 없이 바로 동작. 운영 시 PostgreSQL 등 DB로 교체 권장 |
| 실행 환경 | Node.js 18.18 이상 | |

## 실행 방법

### 1. Node.js 설치
[nodejs.org](https://nodejs.org)에서 LTS 버전을 설치합니다. 설치 후 터미널(Windows는 PowerShell)에서 확인합니다.

```bash
node -v   # v18.18 이상이면 됩니다
```

### 2. 코드 받기와 패키지 설치

```bash
git clone https://github.com/Peterseo9503/SecureCheck.git
cd SecureCheck
npm install
```

### 3. 관리자 비밀번호 설정
프로젝트 폴더에 `.env.local` 파일을 만들고 비밀번호를 적습니다. 이 파일은 Git에 올라가지 않습니다.

macOS / Linux:
```bash
cp .env.example .env.local
```

Windows (PowerShell):
```powershell
Copy-Item .env.example .env.local
```

그다음 `.env.local`을 열어 `ADMIN_PASSWORD` 값을 강한 비밀번호로 바꿉니다.

### 4. 실행

개발 모드:
```bash
npm run dev
```

운영 모드:
```bash
npm run build
npm start
```

- 사용자 화면: http://localhost:3000
- 관리자 화면: http://localhost:3000/admin

3000번 포트를 이미 쓰고 있다면 `npm start -- -p 3001`처럼 다른 포트를 지정합니다.

## 폴더 구조

```
app/
  page.tsx                    사용자 홈 (직군 선택)
  check/[type]/page.tsx       자가진단 화면 (it | non-it)
  admin/login/page.tsx        관리자 로그인
  admin/page.tsx              관리자 대시보드
  api/submit/route.ts         응답 제출, 채점, 저장
  api/admin/login|logout      관리자 세션
  api/admin/stats/route.ts    집계 결과
  api/admin/submissions/      응답 목록, CSV
components/SurveyForm.tsx     문항 입력과 결과 화면
lib/questions.ts              문항, 가중치, 개선 방법, 부서 목록, 사번 형식
lib/scoring.ts                채점과 등급 기준
lib/stats.ts                  집계 로직
lib/store.ts                  응답 저장소 (JSON 파일)
lib/session.ts                관리자 세션 토큰
middleware.ts                 /admin, /api/admin 보호
```

## 바꾸기 쉬운 것

- **문항 추가 · 수정**: `lib/questions.ts`의 `QUESTIONS` (가중치 `weight`, 개선 방법 `tip` 포함)
- **부서 목록**: `lib/questions.ts`의 `DEPARTMENTS`
- **사번 형식**: `lib/questions.ts`의 `EMP_ID_PATTERN`
- **등급 기준**: `lib/scoring.ts`의 `gradeOf` (90점 이상 양호, 70점 이상 주의, 그 미만 취약)
- **부서 평균 비공개 기준**: `lib/stats.ts`의 `MIN_GROUP_SIZE` (현재 5명)

## 운영 전 체크리스트

1. **DB로 교체**: 응답이 많아지거나 서버를 여러 대 쓰면 `lib/store.ts`를 PostgreSQL 등으로 바꿉니다.
2. **관리자 인증 강화**: 지금은 공용 비밀번호 하나입니다. 사내 계정(AD, SSO) 연동과 관리자별 접속 기록을 권장합니다.
3. **HTTPS 적용**: HTTPS 없이 외부에 배포하지 마세요.
4. **사내망 제한**: 사내 네트워크에서만 접속되도록 제한하는 것을 권장합니다.
5. **개인정보 검토**: 사번이 저장되므로 보관 기간과 열람 권한을 보안팀과 정하세요.
6. **Next.js 업데이트**: 외부 공개 전에는 Next.js를 최신 버전으로 올리세요.

> 문항과 기준은 초안입니다. 실제 점검 기준은 사내 보안 지침이나 공공 가이드(개인정보 안전성 확보조치, ISMS-P 등)에 맞춰 보안팀과 검토해 주세요.
