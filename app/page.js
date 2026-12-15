'use client';

import { useState, useEffect, useRef } from 'react';

const REGION_OPTIONS = [
  '전국', '서울', '경기', '인천', '부산', '대구',
  '광주', '대전', '울산', '세종', '강원', '충북',
  '충남', '전북', '전남', '경북', '경남', '제주',
];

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

const PERK_OPTIONS = [
  '주차 가능',
  '예약·상담 가능',
  '단체석·넓은 공간',
  '야간·주말 운영',
  '24시·무인 운영',
  '초보·첫방문 환영',
  '아이·가족 동반',
  '반려동물 동반',
  '포장·배달 가능',
  '1인·혼자 방문 추천',
];

export default function HomePage() {
  const [activeTab, setActiveTab] = useState('grant');

  // 사업자 조회 상태
  const [bizInput, setBizInput] = useState('');
  const [bizLoading, setBizLoading] = useState(false);
  const [bizResult, setBizResult] = useState(null);
  const [bizError, setBizError] = useState('');

  // 지원금 맞춤 필터 상태
  const [region, setRegion] = useState('전국');
  const [category, setCategory] = useState('전업종');
  const [stage, setStage] = useState('전체');
  const [grants, setGrants] = useState([]);
  const [grantsLoading, setGrantsLoading] = useState(true);

  // AI 가게 검색 진단 상태
  const [storeName, setStoreName] = useState('');
  const [storeArea, setStoreArea] = useState('');
  const [storeType, setStoreType] = useState('음식점·카페');
  const [storeMenu, setStoreMenu] = useState('');
  const [selectedPerks, setSelectedPerks] = useState(['주차 가능', '예약·상담 가능']);
  const [aiReport, setAiReport] = useState(null);

  // 마진·수수료 계산기 상태
  const [salePrice, setSalePrice] = useState('20000');
  const [costPrice, setCostPrice] = useState('6500');
  const [channelType, setChannelType] = useState('delivery');
  const [feeRate, setFeeRate] = useState('9.8');
  const [deliveryCost, setDeliveryCost] = useState('2500');
  const [calcTaxType, setCalcTaxType] = useState('general');

  // 공유 모달 상태
  const [shareModal, setShareModal] = useState(null);
  const [copiedMsg, setCopiedMsg] = useState('');
  const canvasRef = useRef(null);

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
        if (data.taxType?.includes('간이')) {
          setCalcTaxType('simple');
        } else if (data.taxType?.includes('일반')) {
          setCalcTaxType('general');
        }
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

  const togglePerk = (perk) => {
    setSelectedPerks((prev) =>
      prev.includes(perk) ? prev.filter((p) => p !== perk) : [...prev, perk]
    );
  };

  const runAiDiagnosis = () => {
    const name = storeName.trim() || '우리동네 대표매장';
    const area = storeArea.trim() || '우리동네';
    const menu = storeMenu.trim() || '시그니처 대표서비스';
    const shortType = storeType.split('·')[0];

    let score = 48;
    if (storeName.trim()) score += 10;
    if (storeArea.trim()) score += 12;
    if (storeMenu.trim()) score += 12;
    score += Math.min(selectedPerks.length * 4, 16);
    if (score > 98) score = 98;

    const keywords = [
      `${area} ${shortType} 추천`,
      `${area} ${menu.split(',')[0].trim()}`,
      ...selectedPerks.slice(0, 3).map((p) => `${area} ${p}`),
    ].slice(0, 5);

    const placeBio = `[${area} ${storeType} · ${name}]\n${area}에서 ${selectedPerks.slice(0, 2).join(', ') || '편안한 이용'}으로 찾기 좋은 ${name}입니다. 대표 항목인 '${menu}'를 정성껏 제공하며, 방문 목적에 맞춘 쾌적한 환경을 갖추고 있습니다.`;

    const qnaList = [
      `Q1. ${area}에서 ${selectedPerks[0] || '방문하기 좋은'} ${shortType} 어디가 좋을까요?\nA1. '${name}'을 추천합니다. 대표 항목(${menu})과 함께 ${selectedPerks.slice(0, 2).join(', ') || '친절한 안내'}를 갖추고 있어 만족도가 높습니다.`,
      `Q2. ${area} ${menu.split(',')[0].trim()} 잘하는 곳 특징은 무엇인가요?\nA2. ${name}은 ${selectedPerks[1] || selectedPerks[0] || '쾌적한 공간'} 조건을 갖추고 있어 처음 방문하시는 분들도 편하게 이용하실 수 있습니다.`,
      `Q3. ${area} 근처에서 예약이나 문의가 편한 ${shortType}이 있나요?\nA3. ${name}은 네이버 플레이스를 통해 영업시간과 대표 메뉴(${menu})를 투명하게 안내하고 있습니다.`,
    ].join('\n\n');

    const snsPost = `✨ ${area}에서 ${shortType} 찾으신다면 '${name}'!\n\n대표 추천: ${menu}\n우리 매장 강점: ${selectedPerks.map((p) => `✔ ${p}`).join(' ')}\n\n오늘도 정성을 다해 준비했습니다. 편하게 들러주세요!\n\n${keywords.map((k) => `#${k.replace(/\s+/g, '')}`).join(' ')} #${area.replace(/\s+/g, '')}맛집 #${area.replace(/\s+/g, '')}추천`;

    setAiReport({
      name,
      area,
      storeType,
      score,
      keywords,
      placeBio,
      qnaList,
      snsPost,
      missingTip:
        selectedPerks.length < 2
          ? '매장 강점 태그를 2개 이상 추가하면 AI의 상황별 추천 확률이 크게 올라갑니다.'
          : '아래 소개글과 예상 Q&A를 네이버 플레이스 소개란·소식란에 등록해 두시면 AI 검색 노출에 유리합니다.',
    });
  };

  const handleChannelChange = (type) => {
    setChannelType(type);
    if (type === 'store') {
      setFeeRate('1.5');
      setDeliveryCost('0');
    } else {
      setFeeRate('9.8');
      setDeliveryCost('2500');
    }
  };

  const calculateMargin = () => {
    const price = Math.max(0, Number(salePrice) || 0);
    const cost = Math.max(0, Number(costPrice) || 0);
    const rate = Math.max(0, Number(feeRate) || 0);
    const deliv = Math.max(0, Number(deliveryCost) || 0);

    const platformFee = Math.round(price * (rate / 100));
    const vatEstimate =
      calcTaxType === 'general'
        ? Math.max(0, Math.round((price - cost) / 11))
        : Math.round(price * 0.015);
    const netProfit = price - cost - platformFee - deliv - vatEstimate;
    const marginRate = price > 0 ? ((netProfit / price) * 100).toFixed(1) : '0.0';

    return {
      price,
      cost,
      platformFee,
      deliv,
      vatEstimate,
      netProfit,
      marginRate,
    };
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
  const marginData = calculateMargin();

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', backgroundColor: '#ffffff', boxShadow: '0 0 20px rgba(0,0,0,0.04)', display: 'flex', flexDirection: 'column' }}>
      {/* 상단 헤더 */}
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
          지원금 조회부터 AI 검색 진단, 순수익 계산까지 한 번에 확인하세요.
        </p>

        {/* 상단 3단 탭 전환 */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginTop: 16, backgroundColor: '#f2f4f6', padding: 4, borderRadius: 12 }}>
          <button
            onClick={() => setActiveTab('grant')}
            style={{
              padding: '10px 4px',
              borderRadius: 9,
              border: 'none',
              fontWeight: 700,
              fontSize: 13,
              cursor: 'pointer',
              backgroundColor: activeTab === 'grant' ? '#ffffff' : 'transparent',
              color: activeTab === 'grant' ? '#191f28' : '#6b7684',
              boxShadow: activeTab === 'grant' ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
            }}
          >
            💰 지원금 진단
          </button>
          <button
            onClick={() => setActiveTab('ai')}
            style={{
              padding: '10px 4px',
              borderRadius: 9,
              border: 'none',
              fontWeight: 700,
              fontSize: 13,
              cursor: 'pointer',
              backgroundColor: activeTab === 'ai' ? '#ffffff' : 'transparent',
              color: activeTab === 'ai' ? '#191f28' : '#6b7684',
              boxShadow: activeTab === 'ai' ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
            }}
          >
            🤖 AI 가게진단
          </button>
          <button
            onClick={() => setActiveTab('margin')}
            style={{
              padding: '10px 4px',
              borderRadius: 9,
              border: 'none',
              fontWeight: 700,
              fontSize: 13,
              cursor: 'pointer',
              backgroundColor: activeTab === 'margin' ? '#ffffff' : 'transparent',
              color: activeTab === 'margin' ? '#191f28' : '#6b7684',
              boxShadow: activeTab === 'margin' ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
            }}
          >
            🧮 마진계산기
          </button>
        </div>
      </header>

      {copiedMsg && (
        <div style={{ backgroundColor: '#191f28', color: '#fff', textAlign: 'center', padding: '10px 16px', fontSize: 13, fontWeight: 600 }}>
          {copiedMsg}
        </div>
      )}

      {/* 탭 1: 10초 지원금 자가진단 */}
      {activeTab === 'grant' && (
        <main style={{ padding: 20, flex: 1 }}>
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

            <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ fontSize: 12, color: '#8b95a1' }}>미리보기:</span>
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

          {/* 2. 지역 선택 (전국 + 17개 시·도) */}
          <section style={{ marginTop: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontSize: 13, fontWeight: 700 }}>2. 사업장 지역 선택</span>
              <span style={{ fontSize: 11, color: '#2563eb', fontWeight: 700 }}>{region}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 5 }}>
              {REGION_OPTIONS.map((reg) => (
                <button
                  key={reg}
                  onClick={() => setRegion(reg)}
                  style={{
                    padding: '7px 2px',
                    borderRadius: 8,
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                    border: region === reg ? '1px solid #2563eb' : '1px solid #e5e8eb',
                    backgroundColor: region === reg ? '#eff6ff' : '#ffffff',
                    color: region === reg ? '#2563eb' : '#4e5968',
                  }}
                >
                  {reg}
                </button>
              ))}
            </div>
          </section>

          {/* 3. 업종 선택 (10대 분야) */}
          <section style={{ marginTop: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontSize: 13, fontWeight: 700 }}>3. 업종 선택 (10대 분야)</span>
              <span style={{ fontSize: 11, color: '#2563eb', fontWeight: 700 }}>{category}</span>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {INDUSTRY_OPTIONS.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  style={{
                    padding: '6px 11px',
                    borderRadius: 99,
                    fontSize: 12,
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

          {/* 4. 사업 연차 · 1인 사업자 조건 */}
          <section style={{ marginTop: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontSize: 13, fontWeight: 700 }}>4. 창업 연차 · 운영 형태</span>
              <span style={{ fontSize: 11, color: '#2563eb', fontWeight: 700 }}>{stage}</span>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {STAGE_OPTIONS.map((st) => (
                <button
                  key={st}
                  onClick={() => setStage(st)}
                  style={{
                    padding: '6px 11px',
                    borderRadius: 99,
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                    border: stage === st ? '1px solid #2563eb' : '1px solid #e5e8eb',
                    backgroundColor: stage === st ? '#eff6ff' : '#ffffff',
                    color: stage === st ? '#2563eb' : '#4e5968',
                  }}
                >
                  {st}
                </button>
              ))}
            </div>
          </section>

          {/* 지원금 결과 리스트 */}
          <section style={{ marginTop: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h2 style={{ fontSize: 16, fontWeight: 800, margin: 0 }}>
                맞춤 지원사업 <span style={{ color: '#2563eb' }}>{filteredGrants.length}건</span>
              </h2>
              <span style={{ fontSize: 11, color: '#8b95a1' }}>{region} · {category}</span>
            </div>

            {grantsLoading ? (
              <p style={{ fontSize: 14, color: '#6b7684', textAlign: 'center', padding: 24 }}>최신 지원금을 불러오는 중입니다...</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {filteredGrants.map((grant, index) => {
                  const isRegionMatch = region !== '전국' && (grant.regions || []).includes(region);
                  const isIndustryMatch = category !== '전업종' && (grant.industries || []).includes(category);
                  const isHighlighted = isRegionMatch || isIndustryMatch;

                  return (
                    <div key={grant.id}>
                      <div
                        style={{
                          border: isHighlighted ? '1.5px solid #93c5fd' : '1px solid #e5e8eb',
                          borderRadius: 16,
                          padding: 16,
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
                  );
                })}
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

      {/* 탭 2: AI 가게 검색 진단 */}
      {activeTab === 'ai' && (
        <main style={{ padding: 20, flex: 1 }}>
          <section style={{ backgroundColor: '#f8fafc', border: '1px solid #e5e8eb', borderRadius: 16, padding: 16 }}>
            <h2 style={{ fontSize: 16, fontWeight: 800, margin: '0 0 12px' }}>우리 가게 AI 추천 준비도 진단</h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <input
                type="text"
                placeholder="가게·업체 이름 (예: 대소면 정성식당)"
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
                  {INDUSTRY_OPTIONS.filter((opt) => opt !== '전업종').map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                placeholder="대표 메뉴·상품 또는 핵심 서비스"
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
              AI 추천 점수 & 홍보 패키지 생성하기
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

              {/* 복붙 패키지 1: 네이버 플레이스 소개글 */}
              <div style={{ marginTop: 16, backgroundColor: '#fff', padding: 12, borderRadius: 12, border: '1px solid #e5e8eb' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span style={{ fontSize: 12, fontWeight: 700 }}>1️⃣ 네이버 플레이스 AI 최적화 소개글</span>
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

              {/* 복붙 패키지 2: AI 예상 Q&A 3세트 */}
              <div style={{ marginTop: 12, backgroundColor: '#fff', padding: 12, borderRadius: 12, border: '1px solid #e5e8eb' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span style={{ fontSize: 12, fontWeight: 700 }}>2️⃣ AI 검색 대비 예상 질문·답변 (Q&A 3세트)</span>
                  <button
                    onClick={() => handleCopyText(aiReport.qnaList, '예상 Q&A 3세트가 복사되었습니다!')}
                    style={{ fontSize: 11, padding: '4px 8px', borderRadius: 6, border: '1px solid #2563eb', color: '#2563eb', background: '#fff', fontWeight: 700, cursor: 'pointer' }}
                  >
                    복사하기
                  </button>
                </div>
                <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontSize: 12, color: '#334155', fontFamily: 'inherit', lineHeight: 1.5 }}>
                  {aiReport.qnaList}
                </pre>
              </div>

              {/* 복붙 패키지 3: 인스타·당근마켓 홍보글 */}
              <div style={{ marginTop: 12, backgroundColor: '#fff', padding: 12, borderRadius: 12, border: '1px solid #e5e8eb' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span style={{ fontSize: 12, fontWeight: 700 }}>3️⃣ 인스타그램 · 당근마켓 홍보글 초안</span>
                  <button
                    onClick={() => handleCopyText(aiReport.snsPost, 'SNS 홍보글이 복사되었습니다!')}
                    style={{ fontSize: 11, padding: '4px 8px', borderRadius: 6, border: '1px solid #2563eb', color: '#2563eb', background: '#fff', fontWeight: 700, cursor: 'pointer' }}
                  >
                    복사하기
                  </button>
                </div>
                <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontSize: 12, color: '#334155', fontFamily: 'inherit', lineHeight: 1.5 }}>
                  {aiReport.snsPost}
                </pre>
              </div>
            </section>
          )}
        </main>
      )}

      {/* 탭 3: 사장님 10초 마진·수수료 계산기 */}
      {activeTab === 'margin' && (
        <main style={{ padding: 20, flex: 1 }}>
          <section style={{ backgroundColor: '#f8fafc', border: '1px solid #e5e8eb', borderRadius: 16, padding: 16 }}>
            <h2 style={{ fontSize: 16, fontWeight: 800, margin: '0 0 12px' }}>배달·카드 수수료 제외 실제 순수익 계산기</h2>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
              <button
                onClick={() => handleChannelChange('delivery')}
                style={{
                  padding: '10px',
                  borderRadius: 10,
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: 'pointer',
                  border: channelType === 'delivery' ? '1.5px solid #2563eb' : '1px solid #d1d6db',
                  backgroundColor: channelType === 'delivery' ? '#eff6ff' : '#fff',
                  color: channelType === 'delivery' ? '#2563eb' : '#4e5968',
                }}
              >
                🛵 배달앱 주문 기준
              </button>
              <button
                onClick={() => handleChannelChange('store')}
                style={{
                  padding: '10px',
                  borderRadius: 10,
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: 'pointer',
                  border: channelType === 'store' ? '1.5px solid #2563eb' : '1px solid #d1d6db',
                  backgroundColor: channelType === 'store' ? '#eff6ff' : '#fff',
                  color: channelType === 'store' ? '#2563eb' : '#4e5968',
                }}
              >
                🏪 매장·포장 (카드결제)
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: '#4e5968' }}>판매가 (고객 결제금액, 원)</label>
                <input
                  type="number"
                  value={salePrice}
                  onChange={(e) => setSalePrice(e.target.value)}
                  style={{ width: '100%', boxSizing: 'border-box', marginTop: 4, padding: 11, borderRadius: 10, border: '1px solid #d1d6db', fontSize: 15, fontWeight: 700 }}
                />
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: '#4e5968' }}>재료·매입 원가 (포장용기 포함, 원)</label>
                <input
                  type="number"
                  value={costPrice}
                  onChange={(e) => setCostPrice(e.target.value)}
                  style={{ width: '100%', boxSizing: 'border-box', marginTop: 4, padding: 11, borderRadius: 10, border: '1px solid #d1d6db', fontSize: 15, fontWeight: 700 }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: '#4e5968' }}>중개·결제 수수료율 (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={feeRate}
                    onChange={(e) => setFeeRate(e.target.value)}
                    style={{ width: '100%', boxSizing: 'border-box', marginTop: 4, padding: 11, borderRadius: 10, border: '1px solid #d1d6db', fontSize: 14, fontWeight: 700 }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: '#4e5968' }}>사장님 부담 배달비 (원)</label>
                  <input
                    type="number"
                    value={deliveryCost}
                    onChange={(e) => setDeliveryCost(e.target.value)}
                    style={{ width: '100%', boxSizing: 'border-box', marginTop: 4, padding: 11, borderRadius: 10, border: '1px solid #d1d6db', fontSize: 14, fontWeight: 700 }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: '#4e5968', display: 'block', marginBottom: 4 }}>과세유형 (예상 부가세 반영)</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <button
                    onClick={() => setCalcTaxType('general')}
                    style={{
                      padding: '8px',
                      borderRadius: 8,
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                      border: calcTaxType === 'general' ? '1px solid #2563eb' : '1px solid #d1d6db',
                      backgroundColor: calcTaxType === 'general' ? '#eff6ff' : '#fff',
                      color: calcTaxType === 'general' ? '#2563eb' : '#4e5968',
                    }}
                  >
                    일반과세자 (10%)
                  </button>
                  <button
                    onClick={() => setCalcTaxType('simple')}
                    style={{
                      padding: '8px',
                      borderRadius: 8,
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                      border: calcTaxType === 'simple' ? '1px solid #2563eb' : '1px solid #d1d6db',
                      backgroundColor: calcTaxType === 'simple' ? '#eff6ff' : '#fff',
                      color: calcTaxType === 'simple' ? '#2563eb' : '#4e5968',
                    }}
                  >
                    간이과세자 (업종별 감면)
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* 마진 계산 결과 카드 */}
          <section style={{ marginTop: 18, border: '1.5px solid #bfdbfe', borderRadius: 16, padding: 18, backgroundColor: '#f8fbff' }}>
            <div style={{ fontSize: 13, color: '#4e5968', fontWeight: 700 }}>주문 1건당 실제 남는 순수익</div>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 4 }}>
              <span style={{ fontSize: 28, fontWeight: 900, color: marginData.netProfit >= 0 ? '#2563eb' : '#e11d48' }}>
                {marginData.netProfit.toLocaleString()}원
              </span>
              <span style={{ fontSize: 15, fontWeight: 800, color: marginData.netProfit >= 0 ? '#1d4ed8' : '#e11d48' }}>
                실질 마진율 {marginData.marginRate}%
              </span>
            </div>

            <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid #dbeafe', display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#4e5968' }}>
                <span>판매가</span>
                <strong>{marginData.price.toLocaleString()}원</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6b7684' }}>
                <span>(-) 재료·매입 원가</span>
                <span>-{marginData.cost.toLocaleString()}원</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6b7684' }}>
                <span>(-) 중개·결제 수수료 ({feeRate}%)</span>
                <span>-{marginData.platformFee.toLocaleString()}원</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6b7684' }}>
                <span>(-) 사장님 부담 배달비</span>
                <span>-{marginData.deliv.toLocaleString()}원</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6b7684' }}>
                <span>(-) 예상 부가세 ({calcTaxType === 'general' ? '일반과세' : '간이과세'})</span>
                <span>-{marginData.vatEstimate.toLocaleString()}원</span>
              </div>
            </div>

            <div style={{ marginTop: 14, padding: 12, backgroundColor: '#ffffff', borderRadius: 10, fontSize: 12, color: '#1e3a8a', fontWeight: 700 }}>
              💡 월 300건 판매 시 예상 순수익: {(marginData.netProfit * 300).toLocaleString()}원
            </div>

            <button
              onClick={() =>
                handleCopyText(
                  `[사장님 마진 계산 결과]\n판매가: ${marginData.price.toLocaleString()}원\n건당 순수익: ${marginData.netProfit.toLocaleString()}원 (마진율 ${marginData.marginRate}%)\n월 300건 판매 시 예상 순수익: ${(marginData.netProfit * 300).toLocaleString()}원`,
                  '계산 결과가 복사되었습니다!'
                )
              }
              style={{
                width: '100%',
                marginTop: 12,
                padding: 12,
                backgroundColor: '#191f28',
                color: '#fff',
                border: 'none',
                borderRadius: 10,
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              계산 결과 복사하기
            </button>
          </section>
        </main>
      )}

      {/* 공통 하단 푸터 (개인정보 안심 안내 + 애드센스 필수 페이지 링크) */}
      <footer style={{ marginTop: 'auto', padding: '18px 20px 28px', backgroundColor: '#f8fafc', borderTop: '1px solid #e5e8eb', fontSize: 11, color: '#8b95a1', lineHeight: 1.6 }}>
        <div>
          입력하신 사업자등록번호와 매장 정보는 서버에 저장되지 않으며 조회 즉시 폐기됩니다. 본 서비스의 지원사업 정보는 중소벤처기업부·국세청 공공데이터를 기반으로 제공됩니다.
        </div>
        <div style={{ display: 'flex', gap: 12, marginTop: 10, fontWeight: 700 }}>
          <a href="/about" style={{ color: '#4e5968', textDecoration: 'none' }}>서비스 소개</a>
          <span>·</span>
          <a href="/privacy" style={{ color: '#4e5968', textDecoration: 'none' }}>개인정보처리방침</a>
        </div>
      </footer>

      {/* 공유 모달 */}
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
