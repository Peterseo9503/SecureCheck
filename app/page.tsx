import Link from 'next/link';

export default function HomePage() {
  return (
    <section className="hero">
      <h1>보안 자가진단</h1>
      <p className="muted">
        직군을 고르고 질문에 답하면 내 보안 수준과 개선 방법을 바로 알려 드립니다. 약 5분이면 끝나요.
      </p>

      <div className="choice-grid">
        <Link href="/check/it" className="card choice">
          <h2>IT 직군</h2>
          <p>서버, 계정, 백업, 개발 보안 등 기술 항목을 점검합니다.</p>
        </Link>
        <Link href="/check/non-it" className="card choice">
          <h2>비IT 직군</h2>
          <p>문서, 메일, 개인정보, 자리 관리 등 업무 항목을 점검합니다.</p>
        </Link>
      </div>

      <p className="note">
        진단 시 사번과 부서를 입력합니다. 응답은 보안 관리 목적으로만 관리자가 확인합니다.
      </p>
    </section>
  );
}
