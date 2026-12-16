'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

const REGION_LINKS = [
  { slug: 'seoul', name: '서울' },
  { slug: 'gyeonggi', name: '경기' },
  { slug: 'incheon', name: '인천' },
  { slug: 'busan', name: '부산' },
  { slug: 'daegu', name: '대구' },
  { slug: 'gwangju', name: '광주' },
  { slug: 'daejeon', name: '대전' },
  { slug: 'ulsan', name: '울산' },
  { slug: 'sejong', name: '세종' },
  { slug: 'gangwon', name: '강원' },
  { slug: 'chungbuk', name: '충북' },
  { slug: 'chungnam', name: '충남' },
  { slug: 'jeonbuk', name: '전북' },
  { slug: 'jeonnam', name: '전남' },
  { slug: 'gyeongbuk', name: '경북' },
  { slug: 'gyeongnam', name: '경남' },
  { slug: 'jeju', name: '제주' },
];

const REGION_OPTIONS = ['전국', ...REGION_LINKS.map((r) => r.name)];

const INDUSTRY_OPTIONS = [
  '전업종',
  '음식점·카페',
  '도소매·편의점',
  '온라인·쇼핑몰',
  '미용·뷰티',
  '학원·교육·공방',
  '헬스·운동·레저',
  '숙박·공간·무인',
  '제조·정비·기술',
  '병의원·반려동물',
];

const STAGE_OPTIONS = [
  '전체',
  '초기창업(3년이내)',
  '기존사업자(3년이상)',
  '1인사업자',
];

export default function HomePage() {
  const [bizInput, setBizInput] = useState('');
  const [bizLoading, setBizLoading] = useState(false);
  const [bizResult, setBizResult] = useState(null);
  const [bizError, setBizError] = useState('');

  const [region, setRegion] = useState('전국');
  const [category, setCategory] = useState('전업종');
  const [stage, setStage] = useState('전체');
  const [grants, setGrants] = useState([]);
  const [grantsLoading, setGrantsLoading] = useState(true);

  const [shareModal, setShareModal] = useState(null);
  const [copiedMsg, setCopiedMsg] = useState('');

  useEffect(() => {
    fetch('/api/grants')
      .then((res) => res.json())
      .then((data) => {
        if (data?.grants) setGrants(data.grants);
      })
      .finally(() => setGrantsLoading(false));
  }, []);

  const formatBizNo = (val) => {
    const nums = val.replace(/[^0-9]/g, '').slice(0, 10);
    if (nums.length <= 3) return nums;
    if (nums.length <= 5) return `${nums.slice(0, 3)}-${nums.slice(3)}`;
    return `${nums.slice(0, 3)}-${nums.slice(3, 5)}-${nums.slice(5)}`;
  };

  const handleLookupBiz = async (sampleNo) => {
    const target = sampleNo || bizInput;
    if (sampleNo) setBizInput(formatBizNo(sampleNo));
    setBizError('');
    setBizLoading(true);
    try {
      const res = await fetch('/api/biz-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bizNo: target }),
      });
      const data = await res.json();
      if (!data.ok) {
        setBizError(data.message || '조회에 실패했습니다.');
        setBizResult(null);
      } else {
        setBizResult(data);
      }
    } catch {
      setBizError('네트워크 오류가 발생했습니다.');
    } finally {
      setBizLoading(false);
    }
  };

  const getFilteredGrants = () => {
    const filtered = grants.filter((g) => {
      const gRegions = g.regions || ['전국'];
      const gIndustries = g.industries || ['전업종'];
      const gStages = g.stages || ['전체'];
      const gTaxTypes = g.taxTypes || ['일반과세자', '간이과세자'];

      if (bizResult?.statusCode === '02' || bizResult?.statusCode === '03') {
        return gTaxTypes.includes('휴·폐업자');
      }
      if (bizResult?.taxType?.includes('간이') && !gTaxTypes.includes('간이과세자')) {
        return false;
      }
      if (region !== '전국' && !gRegions.includes('전국') && !gRegions.includes(region)) {
        return false;
      }
      if (category !== '전업종' && !gIndustries.includes('전업종') && !gIndustries.includes(category)) {
        return false;
      }
      if (stage !== '전체' && !gStages.includes('전체') && !gStages.includes(stage)) {
        return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      let scoreA = 0;
      let scoreB = 0;
      if (region !== '전국') {
        if ((a.regions || []).includes(region)) scoreA += 3;
        if ((b.regions || []).includes(region)) scoreB += 3;
      }
      if (category !== '전업종') {
        if ((a.industries || []).includes(category)) scoreA += 2;
        if ((b.industries || []).includes(category)) scoreB += 2;
      }
      if (stage !== '전체') {
        if ((a.stages || []).includes(stage)) scoreA += 1;
        if ((b.stages || []).includes(stage)) scoreB += 1;
      }
      return scoreB - scoreA;
    });
  };

  const handleCopyText = (text, label = '복사 완료!') => {
    navigator.clipboard?.writeText(text);
    setCopiedMsg(label);
    setTimeout(() => setCopiedMsg(''), 2200);
  };

  const handleNativeShare = async (title, text) => {
    const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url: shareUrl });
        return;
      } catch {}
    }
    handleCopyText(`${title}\n${text}\n${shareUrl}`, '공유 문구와 링크가 복사되었습니다! 카톡에 붙여넣기 하세요.');
  };

  const filteredGrants = getFilteredGrants();

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', backgroundColor: '#ffffff', boxShadow: '0 0 20px rgba(0,0,0,0.04)', display: 'flex', flexDirection: 'column' }}>
      <header style={{ padding: '18px 20px 14px', borderBottom: '1px solid #f0f2f5' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: '#2563eb', backgroundColor: '#eff6ff', padding: '4px 10px', borderRadius: 99 }}>
            소상공인 무료 자가진단
          </span>
          <span style={{ fontSize: 12, color: '#8b95a1' }}>회원가입 0원 · 즉시 조회</span>
        </div>
        <h1 style={{ fontSize: 20, fontWeight: 800, margin: '10px 0 4px', letterSpacing: '-0.4px' }}>
          사장님 10초 지원금 &amp; AI 가게 진단
        </h1>
        <p style={{ fontSize: 13, color: '#4e5968', margin: 0 }}>
          지원금 조회부터 AI 검색 진단, 순수익 계산까지 한 번에 확인하세요.
        </p>

        <nav style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginTop: 14, backgroundColor: '#f2f4f6', padding: 4, borderRadius: 12 }}>
          <Link href="/" style={{ textAlign: 'center', textDecoration: 'none', padding: '9px 4px', borderRadius: 9, fontWeight: 700, fontSize: 13, backgroundColor: '#ffffff', color: '#191f28', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
            💰 지원금 진단
          </Link>
          <Link href="/ai-store" style={{ textAlign: 'center', textDecoration: 'none', padding: '9px 4px', borderRadius: 9, fontWeight: 700, fontSize: 13, color: '#6b7684' }}>
            🤖 AI 가게진단
          </Link>
          <Link href="/margin-calculator" style={{ textAlign: 'center', textDecoration: 'none', padding: '9px 4px', borderRadius: 9, fontWeight: 700, fontSize: 13, color: '#6b7684' }}>
            🧮 마진계산기
          </Link>
        </nav>
      </header>

      {copiedMsg && (
        <div style={{ backgroundColor: '#191f28', color: '#fff', textAlign: 'center', padding: '10px 16px', fontSize: 13, fontWeight: 600 }}>
          {copiedMsg}
        </div>
      )}

      <main style={{ padding: 18, flex: 1 }}>
        <section style={{ backgroundColor: '#f8fafc', border: '1px solid #e5e8eb', borderRadius: 16, padding: 14 }}>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
            사업자등록번호 입력 (국세청 과세유형 자동 판별)
          </label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              type="text"
              inputMode="numeric"
              placeholder="000-00-00000"
              value={bizInput}
              onChange={(e) => setBizInput(formatBizNo(e.target.value))}
              style={{ flex: 1, padding: '10px 12px', fontSize: 15, fontWeight: 700, borderRadius: 10, border: '1px solid #d1d6db', outline: 'none', backgroundColor: '#fff' }}
            />
            <button
              onClick={() => handleLookupBiz()}
              disabled={bizLoading}
              style={{ padding: '0 16px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 700, fontSize: 14, cursor: 'pointer' }}
            >
              {bizLoading ? '조회중' : '조회'}
            </button>
          </div>

          <div style={{ display: 'flex', gap: 6, marginTop: 7, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: 11, color: '#8b95a1' }}>미리보기:</span>
            <button
              onClick={() => handleLookupBiz('1234567892')}
              style={{ fontSize: 11, padding: '2px 7px', borderRadius: 6, border: '1px solid #d1d6db', background: '#fff', cursor: 'pointer' }}
            >
              간이과세자 예시
            </button>
            <button
              onClick={() => handleLookupBiz('1234567891')}
              style={{ fontSize: 11, padding: '2px 7px', borderRadius: 6, border: '1px solid #d1d6db', background: '#fff', cursor: 'pointer' }}
            >
              일반과세자 예시
            </button>
          </div>

          {bizError && <p style={{ color: '#e11d48', fontSize: 12, marginTop: 8 }}>{bizError}</p>}

          {bizResult && (
            <div style={{ marginTop: 10, padding: 10, backgroundColor: '#ffffff', borderRadius: 10, border: '1px solid #dbeafe' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#1e40af' }}>
                  {bizResult.status} · {bizResult.taxType}
                </span>
                <span style={{ fontSize: 11, backgroundColor: '#dbeafe', color: '#1d4ed8', padding: '2px 7px', borderRadius: 99, fontWeight: 700 }}>
                  확인완료
                </span>
              </div>
              {bizResult.notice && (
                <p style={{ fontSize: 11, color: '#6b7684', margin: '5px 0 0' }}>{bizResult.notice}</p>
              )}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.35fr', gap: 8, marginTop: 12 }}>
            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#6b7684', marginBottom: 4 }}>지역</label>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                style={{ width: '100%', padding: '9px 10px', borderRadius: 9, border: '1px solid #d1d6db', fontSize: 13, fontWeight: 600, backgroundColor: '#fff' }}
              >
                {REGION_OPTIONS.map((reg) => (
                  <option key={reg} value={reg}>{reg}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#6b7684', marginBottom: 4 }}>업종 (10대 분야)</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                style={{ width: '100%', padding: '9px 10px', borderRadius: 9, border: '1px solid #d1d6db', fontSize: 13, fontWeight: 600, backgroundColor: '#fff' }}
              >
                {INDUSTRY_OPTIONS.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ marginTop: 8 }}>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#6b7684', marginBottom: 4 }}>창업 연차 · 운영 형태</label>
            <select
              value={stage}
              onChange={(e) => setStage(e.target.value)}
              style={{ width: '100%', padding: '9px 10px', borderRadius: 9, border: '1px solid #d1d6db', fontSize: 13, fontWeight: 600, backgroundColor: '#fff' }}
            >
              {STAGE_OPTIONS.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>
        </section>

        <section style={{ marginTop: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <h2 style={{ fontSize: 16, fontWeight: 800, margin: 0 }}>
              맞춤 지원사업 <span style={{ color: '#2563eb' }}>{filteredGrants.length}건</span>
            </h2>
            <span style={{ fontSize: 11, color: '#8b95a1' }}>{region} · {category}</span>
          </div>

          {grantsLoading ? (
            <p style={{ fontSize: 14, color: '#6b7684', textAlign: 'center', padding: 24 }}>최신 지원금을 불러오는 중입니다...</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {filteredGrants.map((grant) => {
                const isRegionMatch = region !== '전국' && (grant.regions || []).includes(region);
                const isIndustryMatch = category !== '전업종' && (grant.industries || []).includes(category);
                const isHighlighted = isRegionMatch || isIndustryMatch;

                return (
                  <div
                    key={grant.id}
                    style={{
                      border: isHighlighted ? '1.5px solid #93c5fd' : '1px solid #e5e8eb',
                      borderRadius: 16,
                      padding: 15,
                      backgroundColor: isHighlighted ? '#f8fbff' : '#ffffff',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 6 }}>
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                        {isRegionMatch && (
                          <span style={{ fontSize: 11, fontWeight: 700, color: '#fff', backgroundColor: '#0f172a', padding: '3px 7px', borderRadius: 6 }}>
                            {region} 지역특화
                          </span>
                        )}
                        {isIndustryMatch && (
                          <span style={{ fontSize: 11, fontWeight: 700, color: '#fff', backgroundColor: '#2563eb', padding: '3px 7px', borderRadius: 6 }}>
                            {category} 우대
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
                    <div style={{ fontSize: 12, color: '#8b95a1', marginBottom: 12 }}>주관: {grant.org}</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <a
                        href={grant.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ textAlign: 'center', padding: '10px', backgroundColor: '#2563eb', color: '#fff', borderRadius: 10, fontSize: 13, fontWeight: 700, textDecoration: 'none' }}
                      >
                        공고 원문 보기
                      </a>
                      <button
                        onClick={() =>
                          setShareModal({
                            title: grant.title,
                            text: `[사장님 지원금 알림]\n${grant.title}\n혜택: ${grant.amount}\n지금 내 사업자번호로 대상 여부 확인하기!`,
                          })
                        }
                        style={{ padding: '10px', backgroundColor: '#fee500', color: '#191919', border: 'none', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer' }}
                      >
                        📤 카톡·인스타 공유
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 20 }}>
          <Link href="/ai-store" style={{ textDecoration: 'none', padding: 14, borderRadius: 14, backgroundColor: '#1e293b', color: '#fff' }}>
            <div style={{ fontSize: 11, color: '#93c5fd', fontWeight: 700 }}>무료 진단</div>
            <div style={{ fontSize: 13, fontWeight: 800, marginTop: 4 }}>🤖 AI 가게 추천 점수 →</div>
          </Link>
          <Link href="/margin-calculator" style={{ textDecoration: 'none', padding: 14, borderRadius: 14, backgroundColor: '#eff6ff', color: '#1e3a8a', border: '1px solid #bfdbfe' }}>
            <div style={{ fontSize: 11, color: '#2563eb', fontWeight: 700 }}>순수익 점검</div>
            <div style={{ fontSize: 13, fontWeight: 800, marginTop: 4 }}>🧮 배달 마진 계산기 →</div>
          </Link>
        </section>

        <section style={{ marginTop: 22, padding: 15, backgroundColor: '#f8fafc', borderRadius: 14, border: '1px solid #e5e8eb' }}>
          <h2 style={{ fontSize: 14, fontWeight: 800, margin: '0 0 8px' }}>📍 전국 17개 시·도별 지원금 전용관</h2>
          <p style={{ fontSize: 12, color: '#6b7684', margin: '0 0 10px' }}>
            우리 지역 신용보증재단·지자체 특화 공고를 한눈에 모아볼 수 있습니다.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {REGION_LINKS.map((r) => (
              <Link
                key={r.slug}
                href={`/grants/${r.slug}`}
                style={{ padding: '6px 10px', borderRadius: 8, fontSize: 12, fontWeight: 600, textDecoration: 'none', border: '1px solid #d1d6db', backgroundColor: '#ffffff', color: '#334155' }}
              >
                {r.name} 지원금
              </Link>
            ))}
          </div>
        </section>

        <section style={{ marginTop: 18, padding: 15, borderRadius: 14, border: '1px solid #f0f2f5' }}>
          <h2 style={{ fontSize: 14, fontWeight: 800, margin: '0 0 8px' }}>
            소상공인 정부 지원금 신청 시 자주 놓치는 3가지
          </h2>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, color: '#4e5968', lineHeight: 1.75 }}>
            <li><strong>과세유형에 따른 지원 차이:</strong> 간이과세자는 공과금·고정비 바우처와 이자 보전 사업에서 우대받는 경우가 많으며, 일반과세자는 스마트상점·온라인 판로지원 등 자부담 매칭형 사업 활용 폭이 넓습니다.</li>
            <li><strong>중앙부처 + 지자체 중복 확인:</strong> 중소벤처기업부(소상공인24·기업마당) 공고 외에 시·군청 자체 환경개선 보조금을 함께 신청하면 혜택을 크게 높일 수 있습니다.</li>
            <li><strong>사전 서류 준비:</strong> 사업자등록증명원, 부가가치세 과세표준증명원, 국세·지방세 납세증명서를 홈택스·정부24에서 미리 발급해 두면 선착순 마감 공고에 빠르게 대응할 수 있습니다.</li>
          </ul>
        </section>
      </main>

      <footer style={{ marginTop: 'auto', padding: '18px 20px 28px', backgroundColor: '#f8fafc', borderTop: '1px solid #e5e8eb', fontSize: 11, color: '#8b95a1', lineHeight: 1.6 }}>
        <div>
          입력하신 사업자등록번호와 매장 정보는 서버에 저장되지 않으며 조회 즉시 폐기됩니다. 본 서비스의 지원사업 정보는 중소벤처기업부·국세청 공공데이터를 기반으로 제공됩니다.
        </div>
        <div style={{ display: 'flex', gap: 12, marginTop: 10, fontWeight: 700 }}>
          <Link href="/about" style={{ color: '#4e5968', textDecoration: 'none' }}>서비스 소개</Link>
          <span>·</span>
          <Link href="/privacy" style={{ color: '#4e5968', textDecoration: 'none' }}>개인정보처리방침</Link>
        </div>
      </footer>

      {shareModal && (
        <div
          onClick={() => setShareModal(null)}
          style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, zIndex: 50 }}
        >
          <div onClick={(e) => e.stopPropagation()} style={{ backgroundColor: '#fff', borderRadius: 20, padding: 20, width: '100%', maxWidth: 380 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <strong style={{ fontSize: 16 }}>카카오톡 · 메시지 공유</strong>
              <button onClick={() => setShareModal(null)} style={{ border: 'none', background: 'none', fontSize: 18, cursor: 'pointer' }}>✕</button>
            </div>
            <div style={{ backgroundColor: '#fae100', padding: 14, borderRadius: 14 }}>
              <div style={{ backgroundColor: '#fff', padding: 14, borderRadius: 10 }}>
                <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 6 }}>{shareModal.title}</div>
                <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontSize: 12, color: '#4e5968', fontFamily: 'inherit', lineHeight: 1.5 }}>{shareModal.text}</pre>
              </div>
            </div>
            <button
              onClick={() => handleNativeShare(shareModal.title, shareModal.text)}
              style={{ width: '100%', marginTop: 12, padding: 13, backgroundColor: '#fee500', color: '#191919', border: 'none', borderRadius: 10, fontWeight: 800, fontSize: 14, cursor: 'pointer' }}
            >
              카톡 / 모바일 공유창 열기 (또는 문구 복사)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
