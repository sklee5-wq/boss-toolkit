'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';

const STORE_TYPES = [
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

export default function AiStorePage() {
  const [storeName, setStoreName] = useState('');
  const [storeArea, setStoreArea] = useState('');
  const [storeType, setStoreType] = useState('음식점·카페');
  const [storeMenu, setStoreMenu] = useState('');
  const [extraNote, setExtraNote] = useState('');
  const [selectedPerks, setSelectedPerks] = useState(['주차 가능', '예약·상담 가능']);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiReport, setAiReport] = useState(null);

  const [shareModal, setShareModal] = useState(null);
  const [copiedMsg, setCopiedMsg] = useState('');
  const canvasRef = useRef(null);

  const togglePerk = (perk) => {
    setSelectedPerks((prev) =>
      prev.includes(perk) ? prev.filter((p) => p !== perk) : [...prev, perk]
    );
  };

  const runAiDiagnosis = async () => {
    setAiError('');
    setAiLoading(true);
    try {
      const res = await fetch('/api/ai-diagnosis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          storeName,
          storeArea,
          storeType,
          storeMenu,
          extraNote,
          selectedPerks,
        }),
      });
      const data = await res.json();
      if (!data.ok || !data.report) {
        setAiError(data.message || 'AI 진단에 실패했습니다. 다시 시도해 주세요.');
      } else {
        setAiReport(data.report);
      }
    } catch {
      setAiError('네트워크 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.');
    } finally {
      setAiLoading(false);
    }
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

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', backgroundColor: '#ffffff', boxShadow: '0 0 20px rgba(0,0,0,0.04)', display: 'flex', flexDirection: 'column' }}>
      <header style={{ padding: '18px 20px 14px', borderBottom: '1px solid #f0f2f5' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: '#2563eb', backgroundColor: '#eff6ff', padding: '4px 10px', borderRadius: 99 }}>
            실시간 AI 검색 진단
          </span>
          <span style={{ fontSize: 12, color: '#8b95a1' }}>회원가입 0원 · 맞춤 생성</span>
        </div>
        <h1 style={{ fontSize: 20, fontWeight: 800, margin: '10px 0 4px', letterSpacing: '-0.4px' }}>
          우리 가게 AI 검색 추천 진단
        </h1>
        <p style={{ fontSize: 13, color: '#4e5968', margin: 0 }}>
          AI가 매장 특징을 분석해 소개글·Q&amp;A·홍보글·리뷰 답글까지 작성해 드립니다.
        </p>

        <nav style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginTop: 14, backgroundColor: '#f2f4f6', padding: 4, borderRadius: 12 }}>
          <Link href="/" style={{ textAlign: 'center', textDecoration: 'none', padding: '9px 4px', borderRadius: 9, fontWeight: 700, fontSize: 13, color: '#6b7684' }}>
            💰 지원금 진단
          </Link>
          <Link href="/ai-store" style={{ textAlign: 'center', textDecoration: 'none', padding: '9px 4px', borderRadius: 9, fontWeight: 700, fontSize: 13, backgroundColor: '#ffffff', color: '#191f28', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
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
        <section style={{ backgroundColor: '#f8fafc', border: '1px solid #e5e8eb', borderRadius: 16, padding: 16 }}>
          <h2 style={{ fontSize: 15, fontWeight: 800, margin: '0 0 12px' }}>매장 정보 입력</h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input
              type="text"
              placeholder="가게·업체 이름 (예: 대소면 정성식당)"
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              style={{ padding: 12, borderRadius: 10, border: '1px solid #d1d6db', fontSize: 14, backgroundColor: '#fff' }}
            />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <input
                type="text"
                placeholder="동네/지역 (예: 음성 대소면)"
                value={storeArea}
                onChange={(e) => setStoreArea(e.target.value)}
                style={{ padding: 12, borderRadius: 10, border: '1px solid #d1d6db', fontSize: 14, backgroundColor: '#fff' }}
              />
              <select
                value={storeType}
                onChange={(e) => setStoreType(e.target.value)}
                style={{ padding: 12, borderRadius: 10, border: '1px solid #d1d6db', fontSize: 14, backgroundColor: '#fff' }}
              >
                {STORE_TYPES.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
            <input
              type="text"
              placeholder="대표 메뉴·상품 또는 핵심 서비스 (예: 한우국밥, 수제돈까스)"
              value={storeMenu}
              onChange={(e) => setStoreMenu(e.target.value)}
              style={{ padding: 12, borderRadius: 10, border: '1px solid #d1d6db', fontSize: 14, backgroundColor: '#fff' }}
            />
            <input
              type="text"
              placeholder="우리 가게만의 자랑 한 줄 (선택: 예 - 매일 아침 직접 끓이는 육수)"
              value={extraNote}
              onChange={(e) => setExtraNote(e.target.value)}
              style={{ padding: 12, borderRadius: 10, border: '1px solid #d1d6db', fontSize: 13, backgroundColor: '#fff' }}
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

          {aiError && <p style={{ color: '#e11d48', fontSize: 12, marginTop: 10 }}>{aiError}</p>}

          <button
            onClick={runAiDiagnosis}
            disabled={aiLoading}
            style={{
              width: '100%',
              marginTop: 16,
              padding: 14,
              backgroundColor: aiLoading ? '#93c5fd' : '#2563eb',
              color: '#fff',
              border: 'none',
              borderRadius: 12,
              fontSize: 15,
              fontWeight: 700,
              cursor: aiLoading ? 'wait' : 'pointer',
            }}
          >
            {aiLoading ? 'AI가 매장을 분석하고 문구를 작성 중입니다...' : '실시간 AI 추천 점수 & 홍보 4종 생성하기'}
          </button>
        </section>

        {aiReport && (
          <section style={{ marginTop: 20, border: '1px solid #dbeafe', borderRadius: 16, padding: 18, backgroundColor: '#f8fbff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 6, backgroundColor: aiReport.isLiveAi ? '#dcfce7' : '#e2e8f0', color: aiReport.isLiveAi ? '#166534' : '#475569' }}>
                {aiReport.isLiveAi ? '✨ 실시간 AI 맞춤 분석 완료' : '기본 템플릿 분석'}
              </span>
              <span style={{ backgroundColor: '#2563eb', color: '#fff', padding: '4px 10px', borderRadius: 99, fontSize: 11, fontWeight: 700 }}>
                {aiReport.grade}
              </span>
            </div>

            <div>
              <div style={{ fontSize: 14, color: '#4e5968', fontWeight: 700 }}>{aiReport.name}</div>
              <div style={{ fontSize: 30, fontWeight: 900, color: '#2563eb', marginTop: 2 }}>
                {aiReport.score}점 <span style={{ fontSize: 14, color: '#6b7684', fontWeight: 600 }}>/ 100점</span>
              </div>
            </div>

            <p style={{ fontSize: 13, color: '#334155', marginTop: 10, lineHeight: 1.6, backgroundColor: '#fff', padding: 11, borderRadius: 10, border: '1px solid #e0e7ff' }}>
              💡 {aiReport.missingTip}
            </p>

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
                    text: `[AI 가게 검색 진단 결과]\n가게명: ${aiReport.name}\nAI 추천 점수: ${aiReport.score}점 (${aiReport.grade})\n핵심 키워드: ${aiReport.keywords.map((k) => `#${k}`).join(' ')}`,
                  })
                }
                style={{ padding: 12, backgroundColor: '#fee500', color: '#191919', border: 'none', borderRadius: 10, fontSize: 13, fontWeight: 800, cursor: 'pointer' }}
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
                style={{ padding: 12, backgroundColor: '#191f28', color: '#fff', border: 'none', borderRadius: 10, fontSize: 13, fontWeight: 800, cursor: 'pointer' }}
              >
                📸 인스타 카드 저장
              </button>
            </div>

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
              <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontSize: 12, color: '#334155', fontFamily: 'inherit', lineHeight: 1.6 }}>{aiReport.placeBio}</pre>
            </div>

            <div style={{ marginTop: 12, backgroundColor: '#fff', padding: 12, borderRadius: 12, border: '1px solid #e5e8eb' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span style={{ fontSize: 12, fontWeight: 700 }}>2️⃣ AI 검색 대비 예상 질문·답변 (Q&amp;A 3세트)</span>
                <button
                  onClick={() => handleCopyText(aiReport.qnaList, '예상 Q&A 3세트가 복사되었습니다!')}
                  style={{ fontSize: 11, padding: '4px 8px', borderRadius: 6, border: '1px solid #2563eb', color: '#2563eb', background: '#fff', fontWeight: 700, cursor: 'pointer' }}
                >
                  복사하기
                </button>
              </div>
              <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontSize: 12, color: '#334155', fontFamily: 'inherit', lineHeight: 1.6 }}>{aiReport.qnaList}</pre>
            </div>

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
              <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontSize: 12, color: '#334155', fontFamily: 'inherit', lineHeight: 1.6 }}>{aiReport.snsPost}</pre>
            </div>

            {aiReport.reviewReply && (
              <div style={{ marginTop: 12, backgroundColor: '#fff', padding: 12, borderRadius: 12, border: '1px solid #e5e8eb' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span style={{ fontSize: 12, fontWeight: 700 }}>4️⃣ 손님 리뷰 감사 답글 템플릿</span>
                  <button
                    onClick={() => handleCopyText(aiReport.reviewReply, '리뷰 답글이 복사되었습니다!')}
                    style={{ fontSize: 11, padding: '4px 8px', borderRadius: 6, border: '1px solid #2563eb', color: '#2563eb', background: '#fff', fontWeight: 700, cursor: 'pointer' }}
                  >
                    복사하기
                  </button>
                </div>
                <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontSize: 12, color: '#334155', fontFamily: 'inherit', lineHeight: 1.6 }}>{aiReport.reviewReply}</pre>
              </div>
            )}
          </section>
        )}

        <article style={{ marginTop: 24, padding: 16, backgroundColor: '#f8fafc', borderRadius: 16, border: '1px solid #e5e8eb' }}>
          <h2 style={{ fontSize: 15, fontWeight: 800, margin: '0 0 10px' }}>
            AI 검색 시대, 우리 가게가 먼저 추천받는 4가지 방법
          </h2>
          <p style={{ fontSize: 12, color: '#4e5968', lineHeight: 1.7, margin: '0 0 12px' }}>
            최근 고객들은 단순 키워드 검색 대신 &quot;주차 편하고 아이랑 가기 좋은 동네 식당 알려줘&quot;처럼 구체적인 상황을 AI에게 질문합니다. AI 검색 엔진이 매장을 정확히 추천하려면 온라인에 흩어진 매장 정보를 구조화된 문장으로 정리해 두는 것이 중요합니다.
          </p>
          <ol style={{ margin: 0, paddingLeft: 18, fontSize: 12, color: '#334155', lineHeight: 1.8 }}>
            <li><strong>지역명 + 상황 키워드 조합:</strong> 네이버 플레이스 상세 설명 첫 두 줄에 동네 이름, 대표 메뉴, 방문 상황(단체석·주차·1인 이용 등)을 자연스럽게 포함하세요.</li>
            <li><strong>질문·답변(Q&amp;A) 형태 소식 등록:</strong> 손님이 자주 묻는 주차 방법, 예약 가능 여부, 대표 메뉴 특징을 문답 형식으로 플레이스 소식이나 블로그에 올려두면 AI 요약에 인용될 확률이 높아집니다.</li>
            <li><strong>메뉴명과 가격 정보 최신화:</strong> 대표 메뉴 사진과 정확한 가격, 운영시간(브레이크타임·휴무일 포함)을 최신 상태로 유지해야 AI 추천 누락을 막을 수 있습니다.</li>
            <li><strong>리뷰 답글에 핵심 강점 자연 반영:</strong> 손님 리뷰에 답글을 달 때 메뉴 이름과 매장 특징을 짧게 언급하면 검색 알고리즘이 매장 특성을 더 선명하게 학습합니다.</li>
          </ol>
        </article>
      </main>

      <footer style={{ marginTop: 'auto', padding: '18px 20px 28px', backgroundColor: '#f8fafc', borderTop: '1px solid #e5e8eb', fontSize: 11, color: '#8b95a1', lineHeight: 1.6 }}>
        <div>입력하신 매장 정보는 서버에 저장되지 않으며 진단 완료 즉시 폐기됩니다.</div>
        <div style={{ display: 'flex', gap: 12, marginTop: 8, fontWeight: 700 }}>
          <Link href="/" style={{ color: '#4e5968', textDecoration: 'none' }}>지원금 조회</Link>
          <span>·</span>
          <Link href="/margin-calculator" style={{ color: '#4e5968', textDecoration: 'none' }}>마진 계산기</Link>
          <span>·</span>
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
              <strong style={{ fontSize: 16 }}>
                {shareModal.type === 'insta' ? '인스타그램 스토리 카드' : '카카오톡 · 메시지 공유'}
              </strong>
              <button onClick={() => setShareModal(null)} style={{ border: 'none', background: 'none', fontSize: 18, cursor: 'pointer' }}>✕</button>
            </div>

            {shareModal.type === 'insta' ? (
              <div>
                <canvas ref={canvasRef} style={{ width: '100%', borderRadius: 12, border: '1px solid #e5e8eb' }} />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 12 }}>
                  <button onClick={downloadInstaCard} style={{ padding: 12, backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
                    이미지 저장 (PNG)
                  </button>
                  <button onClick={() => handleCopyText(shareModal.text, '해시태그 문구가 복사되었습니다!')} style={{ padding: 12, backgroundColor: '#f2f4f6', color: '#191f28', border: 'none', borderRadius: 10, fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
                    해시태그 복사
                  </button>
                </div>
              </div>
            ) : (
              <div>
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
            )}
          </div>
        </div>
      )}
    </div>
  );
}
