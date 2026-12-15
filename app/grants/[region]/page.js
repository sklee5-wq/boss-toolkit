import { notFound } from 'next/navigation';
import { REGION_LIST, getRegionBySlug, getAllGrants } from '../../lib/grants';

export const revalidate = 3600;

export async function generateStaticParams() {
  return REGION_LIST.map((r) => ({ region: r.slug }));
}

export async function generateMetadata({ params }) {
  const { region } = await params;
  const info = getRegionBySlug(region);
  if (!info) return { title: '지역별 지원금 안내' };

  return {
    title: `2026 ${info.fullName} 소상공인 지원금 · 정책자금 총정리`,
    description: `${info.fullName}(${info.name}) 사업자 대상 최신 정부·지자체 지원사업, ${info.localOrg} 정책자금과 신청 팁을 한눈에 확인하세요.`,
    openGraph: {
      title: `2026 ${info.fullName} 소상공인 지원금 총정리`,
      description: `${info.fullName} 소상공인 맞춤 지원사업 및 신청 조건 안내`,
    },
  };
}

export default async function RegionGrantPage({ params }) {
  const { region } = await params;
  const info = getRegionBySlug(region);

  if (!info) {
    notFound();
  }

  const { grants } = await getAllGrants();

  const regionGrants = grants
    .filter((g) => (g.regions || []).includes(info.name) || (g.regions || []).includes('전국'))
    .sort((a, b) => {
      const aLocal = (a.regions || []).includes(info.name) ? 1 : 0;
      const bLocal = (b.regions || []).includes(info.name) ? 1 : 0;
      return bLocal - aLocal;
    });

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', backgroundColor: '#ffffff', boxShadow: '0 0 20px rgba(0,0,0,0.04)', display: 'flex', flexDirection: 'column' }}>
      <header style={{ padding: '18px 20px', borderBottom: '1px solid #f0f2f5' }}>
        <a href="/" style={{ fontSize: 13, fontWeight: 700, color: '#2563eb', textDecoration: 'none' }}>
          ← 사업자번호 10초 정밀 조회로 돌아가기
        </a>
        <div style={{ marginTop: 12 }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: '#0f172a', backgroundColor: '#e2e8f0', padding: '4px 9px', borderRadius: 99 }}>
            {info.fullName} 전용 안내
          </span>
        </div>
        <h1 style={{ fontSize: 20, fontWeight: 800, margin: '10px 0 6px', letterSpacing: '-0.4px' }}>
          2026 {info.fullName} 소상공인 지원금 모음
        </h1>
        <p style={{ fontSize: 13, color: '#4e5968', margin: 0, lineHeight: 1.5 }}>
          {info.fullName} 지역 특화 공고와 전국 공통 중소벤처기업부 지원사업을 모아 정리했습니다.
        </p>
      </header>

      <main style={{ padding: 20, flex: 1 }}>
        {/* 지역 핵심 기관 및 신청 팁 */}
        <section style={{ backgroundColor: '#f8fbff', border: '1px solid #dbeafe', borderRadius: 14, padding: 15, marginBottom: 18 }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: '#1d4ed8', marginBottom: 4 }}>
            📍 {info.fullName} 핵심 지원기관
          </div>
          <div style={{ fontSize: 14, fontWeight: 700, color: '#191f28', marginBottom: 8 }}>
            {info.localOrg}
          </div>
          <p style={{ fontSize: 12, color: '#334155', margin: 0, lineHeight: 1.6 }}>
            {info.tip}
          </p>
        </section>

        {/* 사업자번호 맞춤 조회 유도 배너 */}
        <a
          href="/"
          style={{
            display: 'block',
            marginBottom: 20,
            padding: '13px 16px',
            borderRadius: 12,
            backgroundColor: '#2563eb',
            color: '#ffffff',
            textDecoration: 'none',
            textAlign: 'center',
            fontSize: 14,
            fontWeight: 700,
          }}
        >
          내 사업자번호로 {info.name} 맞춤 지원금 10초 필터링하기 →
        </a>

        {/* 지원사업 리스트 */}
        <h2 style={{ fontSize: 16, fontWeight: 800, margin: '0 0 12px' }}>
          신청 가능한 지원사업 <span style={{ color: '#2563eb' }}>{regionGrants.length}건</span>
        </h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {regionGrants.map((grant) => {
            const isLocal = (grant.regions || []).includes(info.name);
            return (
              <article
                key={grant.id}
                style={{
                  border: isLocal ? '1.5px solid #93c5fd' : '1px solid #e5e8eb',
                  borderRadius: 14,
                  padding: 15,
                  backgroundColor: isLocal ? '#f8fbff' : '#ffffff',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 6 }}>
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    {isLocal && (
                      <span style={{ fontSize: 11, fontWeight: 700, color: '#fff', backgroundColor: '#0f172a', padding: '3px 7px', borderRadius: 6 }}>
                        {info.name} 지역특화
                      </span>
                    )}
                    <span style={{ fontSize: 11, fontWeight: 700, color: '#2563eb', backgroundColor: '#eff6ff', padding: '3px 8px', borderRadius: 6 }}>
                      {grant.amount}
                    </span>
                  </div>
                  <span style={{ fontSize: 11, color: '#6b7684', whiteSpace: 'nowrap' }}>{grant.deadline}</span>
                </div>
                <h3 style={{ fontSize: 15, fontWeight: 700, margin: '6px 0', lineHeight: 1.4 }}>{grant.title}</h3>
                <p style={{ fontSize: 13, color: '#4e5968', margin: '0 0 10px', lineHeight: 1.5 }}>{grant.summary}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11, color: '#8b95a1' }}>{grant.org}</span>
                  <a
                    href={grant.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      padding: '7px 12px',
                      backgroundColor: '#191f28',
                      color: '#fff',
                      borderRadius: 8,
                      fontSize: 12,
                      fontWeight: 700,
                      textDecoration: 'none',
                    }}
                  >
                    공고 확인
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        {/* 애드센스·SEO용 지역별 신청 가이드 텍스트 */}
        <section style={{ marginTop: 26, padding: 16, backgroundColor: '#f8fafc', borderRadius: 14, border: '1px solid #e5e8eb' }}>
          <h2 style={{ fontSize: 15, fontWeight: 800, margin: '0 0 8px' }}>
            {info.fullName} 소상공인 지원금 신청 전 필수 체크리스트
          </h2>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, color: '#4e5968', lineHeight: 1.75 }}>
            <li><strong>국세·지방세 완납 여부:</strong> 대부분의 정책자금과 지자체 보조금은 국세·지방세 체납이 없을 때 신청할 수 있습니다.</li>
            <li><strong>간이과세자·영세 소상공인 우대:</strong> 연 매출 기준이 낮은 간이과세자나 1인 자영업자는 공과금 바우처 및 이자 보전 사업에서 우선 선발되는 경우가 많습니다.</li>
            <li><strong>예산 소진 전 조기 신청:</strong> {info.localOrg} 공고는 선착순 마감 비중이 높으므로 사업자등록증과 부가세 과세표준증명원을 미리 발급해 두는 것이 유리합니다.</li>
          </ul>
        </section>

        {/* 다른 지역 바로가기 (내부 링크 SEO) */}
        <section style={{ marginTop: 22 }}>
          <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 10 }}>다른 지역 소상공인 지원금 보기</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {REGION_LIST.map((r) => (
              <a
                key={r.slug}
                href={`/grants/${r.slug}`}
                style={{
                  padding: '6px 10px',
                  borderRadius: 8,
                  fontSize: 12,
                  fontWeight: 600,
                  textDecoration: 'none',
                  border: r.slug === info.slug ? '1px solid #2563eb' : '1px solid #e5e8eb',
                  backgroundColor: r.slug === info.slug ? '#eff6ff' : '#ffffff',
                  color: r.slug === info.slug ? '#2563eb' : '#4e5968',
                }}
              >
                {r.name}
              </a>
            ))}
          </div>
        </section>
      </main>

      <footer style={{ padding: '18px 20px 28px', backgroundColor: '#f8fafc', borderTop: '1px solid #e5e8eb', fontSize: 11, color: '#8b95a1', lineHeight: 1.6 }}>
        <div>본 정보는 중소벤처기업부·국세청 공공데이터를 바탕으로 제공되며, 실제 신청 전 주관 기관의 최종 공고문을 확인해 주세요.</div>
        <div style={{ display: 'flex', gap: 12, marginTop: 8, fontWeight: 700 }}>
          <a href="/" style={{ color: '#4e5968', textDecoration: 'none' }}>홈</a>
          <span>·</span>
          <a href="/about" style={{ color: '#4e5968', textDecoration: 'none' }}>서비스 소개</a>
          <span>·</span>
          <a href="/privacy" style={{ color: '#4e5968', textDecoration: 'none' }}>개인정보처리방침</a>
        </div>
      </footer>
    </div>
  );
}
