'use client';

import { useState, useEffect, useRef } from 'react';

export default function HomePage() {
  const [activeTab, setActiveTab] = useState('grant');

  // 사업자 조회 상태
  const [bizInput, setBizInput] = useState('');
  const [bizLoading, setBizLoading] = useState(false);
  const [bizResult, setBizResult] = useState(null);
  const [bizError, setBizError] = useState('');

  // 추가 조건 필터
  const [region, setRegion] = useState('전국');
  const [category, setCategory] = useState('전업종');
  const [grants, setGrants] = useState([]);
  const [grantsLoading, setGrantsLoading] = useState(true);

  // AI 가게 검색 진단 상태
  const [storeName, setStoreName] = useState('');
  const [storeArea, setStoreArea] = useState('');
  const [storeType, setStoreType] = useState('음식점·카페');
  const [storeMenu, setStoreMenu] = useState('');
  const [selectedPerks, setSelectedPerks] = useState(['주차 가능', '단체석 완비']);
  const [aiReport, setAiReport] = useState(null);

  // 공유 모달 상태
  const [shareModal, setShareModal] = useState(null);
  const [copiedMsg, setCopiedMsg] = useState('');
  const canvasRef = useRef(null);

  const PERK_OPTIONS = [
    '주차 가능',
    '단체석 완비',
    '혼밥·혼술 환영',
    '아이 동반 추천',
    '예약 가능',
    '야간·심야 영업',
    '포장·배달 전문',
    '반려동물 동반',
  ];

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
    return grants.filter((g) => {
      if (bizResult?.statusCode === '02' || bizResult?.statusCode === '03') {
        return g.tags.includes('휴·폐업자');
      }
      if (bizResult?.taxType?.includes('간이') && !g.tags.includes('간이과세자')) {
        return false;
      }
      if (category !== '전업종' && !g.tags.includes('전업종') && !g.tags.includes(category)) {
        return false;
      }
      return true;
    });
  };

  const togglePerk = (perk) => {
    setSelectedPerks((prev) =>
      prev.includes(perk) ? prev.filter((p) => p !== perk) : [...prev, perk]
    );
  };

  const runAiDiagnosis = () => {
    const name = storeName.trim() || '우리동네 대표매장';
    const area = storeArea.trim() || '우리동네';
    const menu = storeMenu.trim() || '시그니처 대표메뉴';

    let score = 48;
    if (storeName.trim()) score += 10;
    if (storeArea.trim()) score += 12;
    if (storeMenu.trim()) score += 12;
    score += Math.min(selectedPerks.length * 4, 16);
    if (score > 98) score = 98;

    const keywords = [
      `${area} ${storeType.split('·')[0]} 추천`,
      `${area} ${menu.split(',')[0].trim()}`,
      ...(selectedPerks.slice(0, 3).map((p) => `${area} ${p}`)),
    ].slice(0, 5);

    const placeBio = `[${area} ${storeType} · ${name}]\n${area}에서 ${selectedPerks.slice(0, 2).join(', ') || '편안한 분위기'}로 찾기 좋은 ${name}입니다. 대표 메뉴인 '${menu}'를 정성껏 준비하며, 방문 목적에 맞춘 쾌적한 공간을 제공합니다.`;

    const qnaText = `Q. ${area}에서 ${selectedPerks[0] || '방문하기 좋은'} ${storeType.split('·')[0]} 어디가 좋을까요?\nA. '${name}'을 추천합니다. 대표 메뉴(${menu})와 함께 ${selectedPerks.join(', ') || '친절한 서비스'}를 갖추고 있어 재방문율이 높습니다.`;

    setAiReport({
      name,
      area,
      storeType,
      score,
      keywords,
      placeBio,
      qnaText,
      missingTip:
        selectedPerks.length < 2
          ? '매장 강점 태그를 2개 이상 추가하면 AI의 상황별 추천 확률이 크게 올라갑니다.'
          : '네이버 플레이스 소식란과 소개글에 위 문구를 그대로 등록해 두시면 AI 검색 노출에 유리합니다.',
    });
  };

  useEffect(() => {
    if (shareModal?.type === 'insta' && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      const w = 540;
      const h = 720;
      canvas.width = w;
      canvas.height = h;

      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#1e3a8a');
      grad.addColorStop(1, '#2563eb');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(36, 48, w - 72, h - 96, 28);
      ctx.fill();

      ctx.fillStyle = '#2563eb';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('AI 가게 검색 추천 진단 리포트', 68, 112);

      ctx.fillStyle = '#111827';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText(shareModal.title.slice(0, 14), 68, 168);

      ctx.fillStyle = '#eff6ff';
      ctx.beginPath();
      ctx.roundRect(68, 200, w - 136, 150, 20);
      ctx.fill();

      ctx.fillStyle = '#1d4ed8';
      ctx.font = 'bold 64px sans-serif';
      ctx.fillText(`${shareModal.score}점`, 96, 292);

      ctx.fillStyle = '#4b5563';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('/ 100점 만점', 275, 290);

      ctx.fillStyle = '#111827';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('AI 추천 핵심 키워드 TOP 3', 68, 405);

      (shareModal.keywords || []).slice(0, 3).forEach((kw, idx) => {
        const y = 430 + idx * 54;
        ctx.fillStyle = '#f3f4f6';
        ctx.beginPath();
        ctx.roundRect(68, y, w - 136, 42, 12);
        ctx.fill();

        ctx.fillStyle = '#1f2937';
        ctx.font = 'bold 18px sans-serif';
        ctx.fillText(`# ${kw}`, 86, y + 27);
      });

      ctx.fillStyle = '#6b7280';
      ctx.font = '16px sans-serif';
      ctx.fillText('내 가게 AI 추천 점수도 10초 만에 무료 진단하기', 68, 632);
    }
  }, [shareModal]);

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

  const downloadInstaCard = () => {
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = 'ai-store-report.png';
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
  };

  const filteredGrants = getFilteredGrants();

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', backgroundColor: '#ffffff', boxShadow: '0 0 20px rgba(0,0,0,0.04)' }}>
      <header style={{ padding: '20px 20px 14px', borderBottom: '1px solid #f0f2f5' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: '#2563eb', backgroundColor: '#eff6ff', padding: '4px 10px', borderRadius: 99 }}>
            소상공인 무료 자가진단
          </span>
          <span style={{ fontSize: 12, color: '#8b95a1' }}>회원가입 0원 · 즉시 조회</span>
        </div>
        <h1 style={{ fontSize: 21, fontWeight: 800, margin: '10px 0 4px', letterSpacing: '-0.4px' }}>
          사장님 10초 지원금 & AI 가게 진단
        </h1>
        <p style={{ fontSize: 13, color: '#4e5968', margin: 0 }}>
          사업자번호로 맞춤 지원금을 찾고, AI 추천 점수도 확인하세요.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 16, backgroundColor: '#f2f4f6', padding: 4, borderRadius: 12 }}>
          <button
            onClick={() => setActiveTab('grant')}
            style={{
              padding: '10px 8px',
              borderRadius: 9,
              border: 'none',
              fontWeight: 700,
              fontSize: 14,
              cursor: 'pointer',
              backgroundColor: activeTab === 'grant' ? '#ffffff' : 'transparent',
              color: activeTab === 'grant' ? '#191f28' : '#6b7684',
              boxShadow: activeTab === 'grant' ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
            }}
          >
            💰 10초 지원금 진단
          </button>
          <button
            onClick={() => setActiveTab('ai')}
            style={{
              padding: '10px 8px',
              borderRadius: 9,
              border: 'none',
              fontWeight: 700,
              fontSize: 14,
              cursor: 'pointer',
              backgroundColor: activeTab === 'ai' ? '#ffffff' : 'transparent',
              color: activeTab === 'ai' ? '#191f28' : '#6b7684',
              boxShadow: activeTab === 'ai' ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
            }}
          >
            🤖 AI 가게 검색 진단
          </button>
        </div>
      </header>

      {copiedMsg && (
        <div style={{ backgroundColor: '#191f28', color: '#fff', textAlign: 'center', padding: '10px 16px', fontSize: 13, fontWeight: 600 }}>
          {copiedMsg}
        </div>
      )}

      {activeTab === 'grant' && (
        <main style={{ padding: 20 }}>
          <section style={{ backgroundColor: '#f8fafc', border: '1px solid #e5e8eb', borderRadius: 16, padding: 16 }}>
            <label style={{ display: 'block', fontSize: 14, fontWeight: 700, marginBottom: 8 }}>
              1. 사업자등록번호 입력 (국세청 과세유형 자동 판별)
            </label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                inputMode="numeric"
                placeholder="000-00-00000"
                value={bizInput}
                onChange={(e) => setBizInput(formatBizNo(e.target.value))}
                style={{
                  flex: 1,
                  padding: '12px 14px',
                  fontSize: 16,
                  fontWeight: 700,
                  borderRadius: 10,
                  border: '1px solid #d1d6db',
                  outline: 'none',
                }}
              />
              <button
                onClick={() => handleLookupBiz()}
                disabled={bizLoading}
                style={{
                  padding: '0 18px',
                  backgroundColor: '#2563eb',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 10,
                  fontWeight: 700,
                  fontSize: 14,
                  cursor: 'pointer',
                }}
              >
                {bizLoading ? '조회중' : '조회'}
              </button>
            </div>

            <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 12, color: '#8b95a1' }}>번호 없이 미리보기:</span>
              <button
                onClick={() => handleLookupBiz('1234567892')}
                style={{ fontSize: 11, padding: '3px 8px', borderRadius: 6, border: '1px solid #d1d6db', background: '#fff', cursor: 'pointer' }}
              >
                간이과세자 예시
              </button>
              <button
                onClick={() => handleLookupBiz('1234567891')}
                style={{ fontSize: 11, padding: '3px 8px', borderRadius: 6, border: '1px solid #d1d6db', background: '#fff', cursor: 'pointer' }}
              >
                일반과세자 예시
              </button>
            </div>

            {bizError && <p style={{ color: '#e11d48', fontSize: 13, marginTop: 8 }}>{bizError}</p>}

            {bizResult && (
              <div style={{ marginTop: 12, padding: 12, backgroundColor: '#ffffff', borderRadius: 12, border: '1px solid #dbeafe' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#1e40af' }}>
                    {bizResult.status} · {bizResult.taxType}
                  </span>
                  <span style={{ fontSize: 11, backgroundColor: '#dbeafe', color: '#1d4ed8', padding: '2px 8px', borderRadius: 99, fontWeight: 700 }}>
                    확인완료
                  </span>
                </div>
                {bizResult.notice && (
                  <p style={{ fontSize: 11, color: '#6b7684', margin: '6px 0 0' }}>{bizResult.notice}</p>
                )}
              </div>
            )}
          </section>

          <section style={{ marginTop: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>2. 업종 선택</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {['전업종', '음식점·카페', '도소매·쇼핑몰', '미용·서비스'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  style={{
                    padding: '7px 12px',
                    borderRadius: 99,
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                    border: category === cat ? '1px solid #2563eb' : '1px solid #e5e8eb',
                    backgroundColor: category === cat ? '#eff6ff' : '#ffffff',
                    color: category === cat ? '#2563eb' : '#4e5968',
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          </section>

          <section style={{ marginTop: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h2 style={{ fontSize: 16, fontWeight: 800, margin: 0 }}>
                맞춤 지원사업 <span style={{ color: '#2563eb' }}>{filteredGrants.length}건</span>
              </h2>
              <span style={{ fontSize: 12, color: '#8b95a1' }}>{region} 기준</span>
            </div>

            {grantsLoading ? (
              <p style={{ fontSize: 14, color: '#6b7684', textAlign: 'center', padding: 24 }}>최신 지원금을 불러오는 중입니다...</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {filteredGrants.map((grant, index) => (
                  <div key={grant.id}>
                    <div style={{ border: '1px solid #e5e8eb', borderRadius: 16, padding: 16 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 6 }}>
                        <span style={{ fontSize: 11, fontWeight: 700, color: '#2563eb', backgroundColor: '#eff6ff', padding: '3px 8px', borderRadius: 6 }}>
                          {grant.amount}
                        </span>
                        <span style={{ fontSize: 11, color: '#6b7684' }}>{grant.deadline}</span>
                      </div>
                      <h3 style={{ fontSize: 15, fontWeight: 700, margin: '6px 0', lineHeight: 1.4 }}>{grant.title}</h3>
                      <p style={{ fontSize: 13, color: '#4e5968', margin: '0 0 10px', lineHeight: 1.5 }}>{grant.summary}</p>
                      <div style={{ fontSize: 12, color: '#8b95a1', marginBottom: 12 }}>주관: {grant.org}</div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                        <a
                          href={grant.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            textAlign: 'center',
                            padding: '10px',
                            backgroundColor: '#2563eb',
                            color: '#fff',
                            borderRadius: 10,
                            fontSize: 13,
                            fontWeight: 700,
                            textDecoration: 'none',
                          }}
                        >
                          공고 원문 보기
                        </a>
                        <button
                          onClick={() =>
                            setShareModal({
                              type: 'grant',
                              title: grant.title,
                              subtitle: `${grant.amount} (${grant.org})`,
                              text: `[사장님 지원금 알림]\n${grant.title}\n혜택: ${grant.amount}\n지금 내 사업자번호로 대상 여부 확인하기!`,
                            })
                          }
                          style={{
                            padding: '10px',
                            backgroundColor: '#fee500',
                            color: '#191919',
                            border: 'none',
                            borderRadius: 10,
                            fontSize: 13,
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          📤 카톡·인스타 공유
                        </button>
                      </div>
                    </div>

                    {index === 1 && (
                      <div
                        style={{
                          marginTop: 12,
                          padding: 14,
                          borderRadius: 14,
                          backgroundColor: '#f8fafc',
                          border: '1px dashed #cbd5e1',
                          textAlign: 'center',
                        }}
                      >
                        <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 700 }}>AD · 소상공인 맞춤 제휴 영역</div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#334155', marginTop: 4 }}>
                          간이·일반과세자 부가세 환급 조회 & 매장 포스기 지원금 확인
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <div
            onClick={() => setActiveTab('ai')}
            style={{
              marginTop: 20,
              padding: 16,
              borderRadius: 16,
              backgroundColor: '#1e293b',
              color: '#fff',
              cursor: 'pointer',
            }}
          >
            <div style={{ fontSize: 12, color: '#93c5fd', fontWeight: 700 }}>보너스 무료 진단</div>
            <div style={{ fontSize: 15, fontWeight: 700, marginTop: 4 }}>
              요즘 손님들이 AI에게 물어볼 때 우리 가게도 추천될까? →
            </div>
          </div>
        </main>
      )}

      {activeTab === 'ai' && (
        <main style={{ padding: 20 }}>
          <section style={{ backgroundColor: '#f8fafc', border: '1px solid #e5e8eb', borderRadius: 16, padding: 16 }}>
            <h2 style={{ fontSize: 16, fontWeight: 800, margin: '0 0 12px' }}>우리 가게 AI 추천 준비도 진단</h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <input
                type="text"
                placeholder="가게 이름 (예: 대소면 정성식당)"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                style={{ padding: 12, borderRadius: 10, border: '1px solid #d1d6db', fontSize: 14 }}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <input
                  type="text"
                  placeholder="동네/지역 (예: 음성 대소면)"
                  value={storeArea}
                  onChange={(e) => setStoreArea(e.target.value)}
                  style={{ padding: 12, borderRadius: 10, border: '1px solid #d1d6db', fontSize: 14 }}
                />
                <select
                  value={storeType}
                  onChange={(e) => setStoreType(e.target.value)}
                  style={{ padding: 12, borderRadius: 10, border: '1px solid #d1d6db', fontSize: 14, backgroundColor: '#fff' }}
                >
                  <option>음식점·카페</option>
                  <option>미용·뷰티</option>
                  <option>병원·약국·운동</option>
                  <option>도소매·공방</option>
                </select>
              </div>
              <input
                type="text"
                placeholder="대표 메뉴 또는 핵심 서비스 (예: 한우국밥, 수제돈까스)"
                value={storeMenu}
                onChange={(e) => setStoreMenu(e.target.value)}
                style={{ padding: 12, borderRadius: 10, border: '1px solid #d1d6db', fontSize: 14 }}
              />
            </div>

            <div style={{ fontSize: 13, fontWeight: 700, margin: '14px 0 8px' }}>우리 가게 강점 선택 (중복 가능)</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {PERK_OPTIONS.map((perk) => {
                const active = selectedPerks.includes(perk);
                return (
                  <button
                    key={perk}
                    onClick={() => togglePerk(perk)}
                    style={{
                      padding: '6px 11px',
                      borderRadius: 99,
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                      border: active ? '1px solid #2563eb' : '1px solid #d1d6db',
                      backgroundColor: active ? '#eff6ff' : '#fff',
                      color: active ? '#2563eb' : '#4e5968',
                    }}
                  >
                    {active ? `✓ ${perk}` : perk}
                  </button>
                );
              })}
            </div>

            <button
              onClick={runAiDiagnosis}
              style={{
                width: '100%',
                marginTop: 16,
                padding: 14,
                backgroundColor: '#2563eb',
                color: '#fff',
                border: 'none',
                borderRadius: 12,
                fontSize: 15,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              AI 추천 점수 & 핵심 키워드 진단하기
            </button>
          </section>

          {aiReport && (
            <section style={{ marginTop: 20, border: '1px solid #dbeafe', borderRadius: 16, padding: 18, backgroundColor: '#f8fbff' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 13, color: '#4e5968', fontWeight: 700 }}>{aiReport.name}</div>
                  <div style={{ fontSize: 28, fontWeight: 900, color: '#2563eb', marginTop: 2 }}>
                    {aiReport.score}점 <span style={{ fontSize: 14, color: '#6b7684', fontWeight: 600 }}>/ 100점</span>
                  </div>
                </div>
                <span style={{ backgroundColor: '#2563eb', color: '#fff', padding: '6px 12px', borderRadius: 99, fontSize: 12, fontWeight: 700 }}>
                  {aiReport.score >= 80 ? 'AI 추천 최상위권' : '보완 시 상위 노출 가능'}
                </span>
              </div>

              <p style={{ fontSize: 13, color: '#334155', marginTop: 10, lineHeight: 1.5 }}>{aiReport.missingTip}</p>

              <div style={{ marginTop: 14 }}>
                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>🔑 AI가 인식하는 핵심 키워드 TOP 5</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {aiReport.keywords.map((kw) => (
                    <span
                      key={kw}
                      style={{ backgroundColor: '#fff', border: '1px solid #bfdbfe', color: '#1e40af', padding: '5px 10px', borderRadius: 8, fontSize: 12, fontWeight: 700 }}
                    >
                      #{kw}
                    </span>
                  ))}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 16 }}>
                <button
                  onClick={() =>
                    setShareModal({
                      type: 'kakao',
                      title: aiReport.name,
                      score: aiReport.score,
                      keywords: aiReport.keywords,
                      text: `[AI 가게 검색 진단 결과]\n가게명: ${aiReport.name}\nAI 추천 점수: ${aiReport.score}점\n핵심 키워드: ${aiReport.keywords.map((k) => `#${k}`).join(' ')}`,
                    })
                  }
                  style={{
                    padding: 12,
                    backgroundColor: '#fee500',
                    color: '#191919',
                    border: 'none',
                    borderRadius: 10,
                    fontSize: 13,
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  💬 카톡 점수 공유
                </button>
                <button
                  onClick={() =>
                    setShareModal({
                      type: 'insta',
                      title: aiReport.name,
                      score: aiReport.score,
                      keywords: aiReport.keywords,
                      text: `${aiReport.name} AI 추천 진단 ${aiReport.score}점 달성! ${aiReport.keywords.map((k) => `#${k}`).join(' ')}`,
                    })
                  }
                  style={{
                    padding: 12,
                    backgroundColor: '#191f28',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 10,
                    fontSize: 13,
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  📸 인스타 카드 저장
                </button>
              </div>

              <div style={{ marginTop: 16, backgroundColor: '#fff', padding: 12, borderRadius: 12, border: '1px solid #e5e8eb' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span style={{ fontSize: 12, fontWeight: 700 }}>📋 네이버 플레이스 AI 최적화 소개글</span>
                  <button
                    onClick={() => handleCopyText(aiReport.placeBio, '소개글이 복사되었습니다!')}
                    style={{ fontSize: 11, padding: '4px 8px', borderRadius: 6, border: '1px solid #2563eb', color: '#2563eb', background: '#fff', fontWeight: 700, cursor: 'pointer' }}
                  >
                    복사하기
                  </button>
                </div>
                <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontSize: 12, color: '#334155', fontFamily: 'inherit', lineHeight: 1.5 }}>
                  {aiReport.placeBio}
                </pre>
              </div>
            </section>
          )}
        </main>
      )}

      {shareModal && (
        <div
          onClick={() => setShareModal(null)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
            zIndex: 50,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ backgroundColor: '#fff', borderRadius: 20, padding: 20, width: '100%', maxWidth: 380 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <strong style={{ fontSize: 16 }}>
                {shareModal.type === 'insta' ? '인스타그램 스토리 카드' : '카카오톡 · 메시지 공유'}
              </strong>
              <button onClick={() => setShareModal(null)} style={{ border: 'none', background: 'none', fontSize: 18, cursor: 'pointer' }}>
                ✕
              </button>
            </div>

            {shareModal.type === 'insta' ? (
              <div>
                <canvas ref={canvasRef} style={{ width: '100%', borderRadius: 12, border: '1px solid #e5e8eb' }} />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 12 }}>
                  <button
                    onClick={downloadInstaCard}
                    style={{ padding: 12, backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 700, fontSize: 13, cursor: 'pointer' }}
                  >
                    이미지 저장 (PNG)
                  </button>
                  <button
                    onClick={() => handleCopyText(shareModal.text, '해시태그 문구가 복사되었습니다!')}
                    style={{ padding: 12, backgroundColor: '#f2f4f6', color: '#191f28', border: 'none', borderRadius: 10, fontWeight: 700, fontSize: 13, cursor: 'pointer' }}
                  >
                    해시태그 복사
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div style={{ backgroundColor: '#fae100', padding: 14, borderRadius: 14 }}>
                  <div style={{ backgroundColor: '#fff', padding: 14, borderRadius: 10 }}>
                    <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 6 }}>{shareModal.title}</div>
                    <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontSize: 12, color: '#4e5968', fontFamily: 'inherit', lineHeight: 1.5 }}>
                      {shareModal.text}
                    </pre>
                  </div>
                </div>
                <button
                  onClick={() => handleNativeShare(shareModal.title, shareModal.text)}
                  style={{
                    width: '100%',
                    marginTop: 12,
                    padding: 13,
                    backgroundColor: '#fee500',
                    color: '#191919',
                    border: 'none',
                    borderRadius: 10,
                    fontWeight: 800,
                    fontSize: 14,
                    cursor: 'pointer',
                  }}
                >
                  카톡 / 모바일 공유창 열기 (또는 문구 복사)
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
