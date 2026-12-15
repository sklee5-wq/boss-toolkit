export const metadata = {
  title: '개인정보처리방침 | 사장님 10초 지원금 & AI 가게 진단',
};

export default function PrivacyPage() {
  return (
    <div style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', backgroundColor: '#ffffff', padding: 24 }}>
      <a href="/" style={{ fontSize: 13, color: '#2563eb', fontWeight: 700, textDecoration: 'none' }}>
        ← 메인 진단 화면으로 돌아가기
      </a>
      <h1 style={{ fontSize: 20, fontWeight: 800, marginTop: 16 }}>개인정보처리방침</h1>
      <p style={{ fontSize: 13, color: '#4e5968', lineHeight: 1.7 }}>
        본 서비스(&apos;사장님 10초 지원금 &amp; AI 가게 진단&apos;)는 소상공인 및 자영업자의 정보 조회 편의를 위해 제공되는 무료 웹 서비스입니다.
      </p>

      <h2 style={{ fontSize: 15, fontWeight: 700, marginTop: 20 }}>1. 개인정보 수집 및 저장 여부</h2>
      <p style={{ fontSize: 13, color: '#4e5968', lineHeight: 1.7 }}>
        이용자가 조회를 위해 입력하는 사업자등록번호, 상호명, 지역, 메뉴 및 매출 원가 정보는 별도의 데이터베이스에 저장되지 않으며, 조회 및 결과 화면 생성 직후 즉시 휘발됩니다.
      </p>

      <h2 style={{ fontSize: 15, fontWeight: 700, marginTop: 20 }}>2. 외부 공공데이터 API 연동</h2>
      <p style={{ fontSize: 13, color: '#4e5968', lineHeight: 1.7 }}>
        사업자 상태 및 과세유형 조회는 공공데이터포털(data.go.kr)을 통해 제공되는 국세청 및 중소벤처기업부 오픈 API를 실시간 호출하여 결과를 안내합니다.
      </p>

      <h2 style={{ fontSize: 15, fontWeight: 700, marginTop: 20 }}>3. 쿠키 및 맞춤형 광고 안내</h2>
      <p style={{ fontSize: 13, color: '#4e5968', lineHeight: 1.7 }}>
        본 서비스는 운영 유지를 위해 Google AdSense 등 제3자 광고 서비스를 게재할 수 있으며, 광고 제공업체는 이용자의 관심사에 기반한 광고를 표시하기 위해 쿠키를 사용할 수 있습니다. 이용자는 브라우저 설정을 통해 쿠키 저장을 거부할 수 있습니다.
      </p>
    </div>
  );
}
