// 문항과 기준 데이터. 서버와 클라이언트 모두에서 사용하므로 Node 전용 코드를 넣지 마세요.

export const SURVEY_TYPES = ['it', 'non-it'] as const;
export type SurveyType = (typeof SURVEY_TYPES)[number];

export const SURVEY_TYPE_LABEL: Record<SurveyType, string> = {
  it: 'IT 직군',
  'non-it': '비IT 직군',
};

export function isSurveyType(value: unknown): value is SurveyType {
  return typeof value === 'string' && (SURVEY_TYPES as readonly string[]).includes(value);
}

// 부서 목록은 실제 병원 조직에 맞게 수정하세요.
export const DEPARTMENTS = [
  '진료부서',
  '간호부서',
  '원무·행정',
  '의료기술',
  'IT·정보화',
  '시설·기타',
] as const;

export type Domain = 'account' | 'device' | 'data' | 'email' | 'physical' | 'dev' | 'ops';

export const DOMAIN_LABEL: Record<Domain, string> = {
  account: '계정·인증',
  device: '기기·소프트웨어',
  data: '개인정보·문서',
  email: '메일·링크',
  physical: '자리·물리 보안',
  dev: '개발·서버',
  ops: '백업·운영',
};

export type Question = {
  id: string;
  text: string;
  domain: Domain;
  types: readonly SurveyType[];
  weight: number; // 점수 가중치 (높을수록 중요)
  tip: string; // 미흡(아니오) 응답 시 보여줄 개선 방법
};

const ALL: readonly SurveyType[] = ['it', 'non-it'];
const IT_ONLY: readonly SurveyType[] = ['it'];
const NON_IT_ONLY: readonly SurveyType[] = ['non-it'];

export const QUESTIONS: Question[] = [
  // 공통 문항
  {
    id: 'c1',
    text: '비밀번호를 서비스마다 다르게 설정하고 있나요?',
    domain: 'account',
    types: ALL,
    weight: 3,
    tip: '한 곳이 유출되면 같은 비밀번호를 쓰는 모든 계정이 위험해집니다. 비밀번호 관리 도구 사용을 권장합니다.',
  },
  {
    id: 'c2',
    text: '2단계 인증(MFA)을 켜 두었나요?',
    domain: 'account',
    types: ALL,
    weight: 3,
    tip: '비밀번호가 유출되어도 두 번째 인증이 있으면 로그인을 막을 수 있습니다. 업무 계정부터 설정하세요.',
  },
  {
    id: 'c3',
    text: '출처가 불분명한 메일의 링크나 첨부파일을 열지 않나요?',
    domain: 'email',
    types: ALL,
    weight: 3,
    tip: '피싱 메일은 병원에서도 자주 발견됩니다. 의심되면 열지 말고 보안팀에 신고하세요.',
  },
  {
    id: 'c4',
    text: '자리를 비울 때 화면을 잠그나요?',
    domain: 'physical',
    types: ALL,
    weight: 2,
    tip: '잠깐 자리를 비운 사이에도 개인정보가 노출될 수 있습니다. 단축키(Win+L, Ctrl+Cmd+Q)로 바로 잠그세요.',
  },
  {
    id: 'c5',
    text: '업무 문서를 개인 메신저나 개인 메일로 보내지 않나요?',
    domain: 'data',
    types: ALL,
    weight: 3,
    tip: '업무 자료가 개인 계정에 남으면 회사가 관리할 수 없습니다. 승인된 업무 도구만 사용하세요.',
  },
  {
    id: 'c6',
    text: '백신과 운영체제 보안 업데이트를 최신 상태로 유지하나요?',
    domain: 'device',
    types: ALL,
    weight: 2,
    tip: '알려진 취약점은 업데이트로 막을 수 있습니다. 자동 업데이트를 켜 두세요.',
  },

  // IT 직군 전용
  {
    id: 'i1',
    text: '업무 PC와 서버에 보안 패치를 정기적으로 적용하나요?',
    domain: 'device',
    types: IT_ONLY,
    weight: 3,
    tip: '패치 일정을 정해 두고 적용 여부를 기록하세요. 중요도 높은 패치는 빠르게 적용해야 합니다.',
  },
  {
    id: 'i2',
    text: '관리자 계정과 일반 업무 계정을 분리했나요?',
    domain: 'account',
    types: IT_ONLY,
    weight: 3,
    tip: '일상 업무를 관리자 권한으로 하면 악성 코드 피해가 커집니다. 관리자 계정은 필요할 때만 쓰세요.',
  },
  {
    id: 'i3',
    text: '퇴사자나 휴직자의 계정을 즉시 비활성화하는 절차가 있나요?',
    domain: 'account',
    types: IT_ONLY,
    weight: 3,
    tip: '인사 변경과 계정 정리를 연결한 절차를 만드세요. 주기적으로 미사용 계정도 점검합니다.',
  },
  {
    id: 'i4',
    text: '중요 데이터를 정기적으로 백업하고, 복구를 실제로 시험해 보나요?',
    domain: 'ops',
    types: IT_ONLY,
    weight: 3,
    tip: '백업이 있어도 복구가 안 되면 의미가 없습니다. 분기마다 샘플 복구 테스트를 하세요.',
  },
  {
    id: 'i5',
    text: '소스 코드나 설정 파일에 비밀번호나 API 키를 넣지 않나요?',
    domain: 'dev',
    types: IT_ONLY,
    weight: 3,
    tip: '코드 저장소에 올라간 키는 노출된 것으로 보고 즉시 폐기 후 재발급하세요. 환경 변수나 비밀 관리 도구를 쓰세요.',
  },
  {
    id: 'i6',
    text: '외부에 공개된 서비스에 입력값 검증과 접근 제어를 적용했나요?',
    domain: 'dev',
    types: IT_ONLY,
    weight: 2,
    tip: '외부 공개 서비스는 가장 먼저 공격받는 곳입니다. 입력값 검증과 권한 확인을 기본으로 구현하세요.',
  },
  {
    id: 'i7',
    text: '서버 접속 로그를 보관하고 주기적으로 확인하나요?',
    domain: 'ops',
    types: IT_ONLY,
    weight: 2,
    tip: '로그가 없으면 사고가 났는지도 알 수 없습니다. 최소 보관 기간을 정하고 이상 접속을 점검하세요.',
  },
  {
    id: 'i8',
    text: '사용 중인 오픈소스 라이브러리의 취약점을 주기적으로 점검하나요?',
    domain: 'dev',
    types: IT_ONLY,
    weight: 2,
    tip: '의존성 점검 도구를 빌드 과정에 넣으면 자동으로 확인할 수 있습니다.',
  },

  // 비IT 직군 전용
  {
    id: 'n1',
    text: '개인정보가 담긴 파일을 외부로 보낼 때 암호를 걸거나 가명 처리를 하나요?',
    domain: 'data',
    types: NON_IT_ONLY,
    weight: 3,
    tip: '개인정보 파일은 암호화하고, 암호는 메일과 다른 경로로 전달하세요.',
  },
  {
    id: 'n2',
    text: '개인정보를 업무가 끝난 뒤 정해진 기준에 따라 파기하나요?',
    domain: 'data',
    types: NON_IT_ONLY,
    weight: 3,
    tip: '보관 기간이 지난 자료는 기준에 맞게 파기하세요. 파기 기록도 남기면 좋습니다.',
  },
  {
    id: 'n3',
    text: 'USB 같은 외부 저장장치를 회사 정책에 맞게 사용하나요?',
    domain: 'device',
    types: NON_IT_ONLY,
    weight: 2,
    tip: '승인되지 않은 USB는 악성 코드 감염 경로가 됩니다. 필요하면 보안팀에 승인 절차를 문의하세요.',
  },
  {
    id: 'n4',
    text: '업무 PC에 허가되지 않은 프로그램을 설치하지 않았나요?',
    domain: 'device',
    types: NON_IT_ONLY,
    weight: 2,
    tip: '무료 프로그램이나 불법 복제 소프트웨어는 악성 코드 경로가 됩니다. 필요한 프로그램은 IT팀에 요청하세요.',
  },
  {
    id: 'n5',
    text: '출력한 문서를 방치하지 않고 바로 회수하나요?',
    domain: 'physical',
    types: NON_IT_ONLY,
    weight: 2,
    tip: '프린터 옆에 남은 문서는 쉽게 노출됩니다. 출력 후 바로 회수하고, 불필요한 문서는 파쇄하세요.',
  },
  {
    id: 'n6',
    text: '메일을 보내기 전에 수신자 주소와 첨부 파일을 확인하나요?',
    domain: 'email',
    types: NON_IT_ONLY,
    weight: 2,
    tip: '잘못된 수신자에게 개인정보를 보내는 사고가 흔합니다. 전송 전에 한 번 더 확인하세요.',
  },
];

export function getQuestions(type: SurveyType): Question[] {
  return QUESTIONS.filter((q) => q.types.includes(type));
}

// 사번 형식: 영문·숫자로 시작하는 영문, 숫자, 하이픈 1~20자. 병원 사번 체계에 맞게 바꾸세요.
export const EMP_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9-]{0,19}$/;
export function normalizeEmpId(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const v = value.trim();
  return EMP_ID_PATTERN.test(v) ? v : null;
}
