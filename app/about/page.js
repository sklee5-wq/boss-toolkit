export const metadata = {
  title: '서비스 소개 | 사장님 10초 지원금 & AI 가게 진단',
};

export default function AboutPage() {
  return (
    <div style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', backgroundColor: '#ffffff', padding: 24 }}>
      <a href="/" style={{ fontSize: 13, color: '#2563eb', fontWeight: 700, textDecoration: 'none' }}>
        ← 메인 진단 화면으로 돌아가기
      </a>
      <h1 style={{ fontSize: 20, fontWeight: 800, marginTop: 16 }}>서비스 소개</h1>
      <p style={{ fontSize: 13, color: '#4e5968', lineHeight: 1.7 }}>
        <strong>사장님 10초 지원금 &amp; AI 가게 진단</strong>은 바쁜 소상공인이 복잡한 회원가입 없이 필요한 정책 지원금과 매장 운영 지표를 10초 만에 점검할 수 있도록 만든 무료 웹 툴킷입니다.
      </p>

      <h2 style={{ fontSize: 15, fontWeight: 700, marginTop: 20 }}>주요 제공 기능</h2>
      <ul style={{ fontSize: 13, color: '#4e5968', lineHeight: 1.8, paddingLeft: 18 }}>
        <li><strong>10초 맞춤 지원금 진단:</strong> 국세청 과세유형(간이·일반)과 17개 시·도 지역, 10대 업종, 창업 연차 조건에 맞는 정부·지자체 지원사업을 필터링합니다.</li>
        <li><strong>AI 가게 검색 진단(GEO):</strong> 생성형 AI 추천 검색 시대에 맞춰 매장의 핵심 키워드를 분석하고, 네이버 플레이스 소개글과 예상 Q&amp;A, SNS 홍보 문구를 자동 생성합니다.</li>
        <li><strong>배달·카드 마진 계산기:</strong> 판매가와 원가, 중개 수수료, 배달비, 과세유형별 부가세를 반영해 주문 1건당 실제 순수익과 마진율을 계산합니다.</li>
      </ul>
    </div>
  );
}
