'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function MarginCalculatorPage() {
  const [salePrice, setSalePrice] = useState('20000');
  const [costPrice, setCostPrice] = useState('6500');
  const [channelType, setChannelType] = useState('delivery');
  const [feeRate, setFeeRate] = useState('7.8');
  const [deliveryCost, setDeliveryCost] = useState('2900');
  const [calcTaxType, setCalcTaxType] = useState('general');
  const [monthlyCount, setMonthlyCount] = useState(300);
  const [copiedMsg, setCopiedMsg] = useState('');

  const handleChannelChange = (type) => {
    setChannelType(type);
    if (type === 'store') {
      setFeeRate('1.1');
      setDeliveryCost('0');
    } else if (type === 'delivery_low') {
      setFeeRate('2.0');
      setDeliveryCost('2400');
    } else {
      setFeeRate('7.8');
      setDeliveryCost('2900');
    }
  };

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
  const marginRateNum = price > 0 ? (netProfit / price) * 100 : 0;
  const marginRate = marginRateNum.toFixed(1);

  const handleCopyText = (text) => {
    navigator.clipboard?.writeText(text);
    setCopiedMsg('계산 결과가 복사되었습니다!');
    setTimeout(() => setCopiedMsg(''), 2200);
  };

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', backgroundColor: '#ffffff', boxShadow: '0 0 20px rgba(0,0,0,0.04)', display: 'flex', flexDirection: 'column' }}>
      <header style={{ padding: '18px 20px 14px', borderBottom: '1px solid #f0f2f5' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: '#2563eb', backgroundColor: '#eff6ff', padding: '4px 10px', borderRadius: 99 }}>
            소상공인 수익 점검
          </span>
          <span style={{ fontSize: 12, color: '#8b95a1' }}>부가세·수수료 자동 반영</span>
        </div>
        <h1 style={{ fontSize: 20, fontWeight: 800, margin: '10px 0 4px', letterSpacing: '-0.4px' }}>
          배달·카드 수수료 실제 마진 계산기
        </h1>
        <p style={{ fontSize: 13, color: '#4e5968', margin: 0 }}>
          판매가에서 원가·중개수수료·배달비·부가세를 뺀 실제 순수익을 계산합니다.
        </p>

        <nav style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginTop: 14, backgroundColor: '#f2f4f6', padding: 4, borderRadius: 12 }}>
          <Link href="/" style={{ textAlign: 'center', textDecoration: 'none', padding: '9px 4px', borderRadius: 9, fontWeight: 700, fontSize: 13, color: '#6b7684' }}>
            💰 지원금 진단
          </Link>
          <Link href="/ai-store" style={{ textAlign: 'center', textDecoration: 'none', padding: '9px 4px', borderRadius: 9, fontWeight: 700, fontSize: 13, color: '#6b7684' }}>
            🤖 AI 가게진단
          </Link>
          <Link href="/margin-calculator" style={{ textAlign: 'center', textDecoration: 'none', padding: '9px 4px', borderRadius: 9, fontWeight: 700, fontSize: 13, backgroundColor: '#ffffff', color: '#191f28', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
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
          <div style={{ fontSize: 12, fontWeight: 700, color: '#4e5968', marginBottom: 8 }}>판매 채널 빠른 선택</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginBottom: 14 }}>
            <button
              onClick={() => handleChannelChange('delivery')}
              style={{
                padding: '9px 4px',
                borderRadius: 10,
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                border: channelType === 'delivery' ? '1.5px solid #2563eb' : '1px solid #d1d6db',
                backgroundColor: channelType === 'delivery' ? '#eff6ff' : '#fff',
                color: channelType === 'delivery' ? '#2563eb' : '#4e5968',
              }}
            >
              🛵 배달(7.8%)
            </button>
            <button
              onClick={() => handleChannelChange('delivery_low')}
              style={{
                padding: '9px 4px',
                borderRadius: 10,
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                border: channelType === 'delivery_low' ? '1.5px solid #2563eb' : '1px solid #d1d6db',
                backgroundColor: channelType === 'delivery_low' ? '#eff6ff' : '#fff',
                color: channelType === 'delivery_low' ? '#2563eb' : '#4e5968',
              }}
            >
              🛵 우대(2.0%)
            </button>
            <button
              onClick={() => handleChannelChange('store')}
              style={{
                padding: '9px 4px',
                borderRadius: 10,
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                border: channelType === 'store' ? '1.5px solid #2563eb' : '1px solid #d1d6db',
                backgroundColor: channelType === 'store' ? '#eff6ff' : '#fff',
                color: channelType === 'store' ? '#2563eb' : '#4e5968',
              }}
            >
              🏪 매장·포장
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: '#4e5968' }}>판매가 (고객 결제금액, 원)</label>
              <input
                type="number"
                value={salePrice}
                onChange={(e) => setSalePrice(e.target.value)}
                style={{ width: '100%', boxSizing: 'border-box', marginTop: 4, padding: 11, borderRadius: 10, border: '1px solid #d1d6db', fontSize: 15, fontWeight: 700, backgroundColor: '#fff' }}
              />
            </div>

            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: '#4e5968' }}>재료·매입 원가 (포장용기 포함, 원)</label>
              <input
                type="number"
                value={costPrice}
                onChange={(e) => setCostPrice(e.target.value)}
                style={{ width: '100%', boxSizing: 'border-box', marginTop: 4, padding: 11, borderRadius: 10, border: '1px solid #d1d6db', fontSize: 15, fontWeight: 700, backgroundColor: '#fff' }}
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
                  style={{ width: '100%', boxSizing: 'border-box', marginTop: 4, padding: 11, borderRadius: 10, border: '1px solid #d1d6db', fontSize: 14, fontWeight: 700, backgroundColor: '#fff' }}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: '#4e5968' }}>사장님 부담 배달비 (원)</label>
                <input
                  type="number"
                  value={deliveryCost}
                  onChange={(e) => setDeliveryCost(e.target.value)}
                  style={{ width: '100%', boxSizing: 'border-box', marginTop: 4, padding: 11, borderRadius: 10, border: '1px solid #d1d6db', fontSize: 14, fontWeight: 700, backgroundColor: '#fff' }}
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

        <section style={{ marginTop: 18, border: '1.5px solid #bfdbfe', borderRadius: 16, padding: 18, backgroundColor: '#f8fbff' }}>
          <div style={{ fontSize: 13, color: '#4e5968', fontWeight: 700 }}>주문 1건당 실제 남는 순수익</div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 4 }}>
            <span style={{ fontSize: 28, fontWeight: 900, color: netProfit >= 0 ? '#2563eb' : '#e11d48' }}>
              {netProfit.toLocaleString()}원
            </span>
            <span style={{ fontSize: 15, fontWeight: 800, color: netProfit >= 0 ? '#1d4ed8' : '#e11d48' }}>
              실질 마진율 {marginRate}%
            </span>
          </div>

          {marginRateNum < 20 && (
            <div style={{ marginTop: 10, padding: '10px 12px', borderRadius: 10, backgroundColor: '#fff1f2', border: '1px solid #fecdd3', fontSize: 12, color: '#be123c', lineHeight: 1.5 }}>
              <strong>⚠️ 마진율 점검 필요:</strong> 임대료·인건비·공과금을 제외하기 전 마진율이 20% 미만입니다. 세트 메뉴 객단가 상향 또는 포장·직접주문 비중 확대를 검토해 보세요.
            </div>
          )}

          <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid #dbeafe', display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#4e5968' }}>
              <span>판매가</span>
              <strong>{price.toLocaleString()}원</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6b7684' }}>
              <span>(-) 재료·매입 원가</span>
              <span>-{cost.toLocaleString()}원</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6b7684' }}>
              <span>(-) 중개·결제 수수료 ({feeRate}%)</span>
              <span>-{platformFee.toLocaleString()}원</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6b7684' }}>
              <span>(-) 사장님 부담 배달비</span>
              <span>-{deliv.toLocaleString()}원</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6b7684' }}>
              <span>(-) 예상 부가세 ({calcTaxType === 'general' ? '일반과세' : '간이과세'})</span>
              <span>-{vatEstimate.toLocaleString()}원</span>
            </div>
          </div>

          <div style={{ marginTop: 14, padding: 12, backgroundColor: '#ffffff', borderRadius: 10, border: '1px solid #e5e8eb' }}>
            <div style={{ display: 'flex', gap: 5, marginBottom: 8 }}>
              {[100, 300, 500, 1000].map((cnt) => (
                <button
                  key={cnt}
                  onClick={() => setMonthlyCount(cnt)}
                  style={{
                    flex: 1,
                    padding: '5px 0',
                    borderRadius: 6,
                    fontSize: 11,
                    fontWeight: 700,
                    cursor: 'pointer',
                    border: monthlyCount === cnt ? '1px solid #2563eb' : '1px solid #e5e8eb',
                    backgroundColor: monthlyCount === cnt ? '#eff6ff' : '#fff',
                    color: monthlyCount === cnt ? '#2563eb' : '#6b7684',
                  }}
                >
                  월 {cnt}건
                </button>
              ))}
            </div>
            <div style={{ fontSize: 13, color: '#1e3a8a', fontWeight: 800 }}>
              💡 월 {monthlyCount.toLocaleString()}건 판매 시 예상 순수익: {(netProfit * monthlyCount).toLocaleString()}원
            </div>
          </div>

          <button
            onClick={() =>
              handleCopyText(
                `[사장님 마진 계산 결과]\n판매가: ${price.toLocaleString()}원\n건당 순수익: ${netProfit.toLocaleString()}원 (마진율 ${marginRate}%)\n월 ${monthlyCount.toLocaleString()}건 판매 시 예상 순수익: ${(netProfit * monthlyCount).toLocaleString()}원`
              )
            }
            style={{ width: '100%', marginTop: 12, padding: 12, backgroundColor: '#191f28', color: '#fff', border: 'none', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer' }}
          >
            계산 결과 복사하기
          </button>
        </section>

        <article style={{ marginTop: 24, padding: 16, backgroundColor: '#f8fafc', borderRadius: 16, border: '1px solid #e5e8eb' }}>
          <h2 style={{ fontSize: 15, fontWeight: 800, margin: '0 0 10px' }}>
            채널별 수수료 구조 및 마진 방어 핵심 포인트
          </h2>
          <p style={{ fontSize: 12, color: '#4e5968', lineHeight: 1.7, margin: '0 0 12px' }}>
            배달앱 주문은 중개수수료 외에도 결제 수수료, 점주 부담 배달비, 포장 용기 비용, 부가가치세가 함께 빠져나가므로 매장 판매보다 체감 마진이 크게 낮아집니다. 아래 기준표를 참고해 우리 매장 요율을 직접 입력해 점검해 보세요.
          </p>

          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, backgroundColor: '#fff', borderRadius: 8, overflow: 'hidden' }}>
            <thead>
              <tr style={{ backgroundColor: '#eff6ff', color: '#1e3a8a' }}>
                <th style={{ padding: '8px 6px', textAlign: 'left', borderBottom: '1px solid #dbeafe' }}>구분</th>
                <th style={{ padding: '8px 6px', textAlign: 'left', borderBottom: '1px solid #dbeafe' }}>일반적 요율 범위</th>
                <th style={{ padding: '8px 6px', textAlign: 'left', borderBottom: '1px solid #dbeafe' }}>체크 사항</th>
              </tr>
            </thead>
            <tbody style={{ color: '#334155' }}>
              <tr>
                <td style={{ padding: '8px 6px', borderBottom: '1px solid #f1f5f9', fontWeight: 700 }}>배달앱 상생요금</td>
                <td style={{ padding: '8px 6px', borderBottom: '1px solid #f1f5f9' }}>2.0% ~ 7.8%</td>
                <td style={{ padding: '8px 6px', borderBottom: '1px solid #f1f5f9' }}>매출 구간별 차등 + 배달비 별도</td>
              </tr>
              <tr>
                <td style={{ padding: '8px 6px', borderBottom: '1px solid #f1f5f9', fontWeight: 700 }}>매장 카드결제</td>
                <td style={{ padding: '8px 6px', borderBottom: '1px solid #f1f5f9' }}>0.4% ~ 1.45%</td>
                <td style={{ padding: '8px 6px', borderBottom: '1px solid #f1f5f9' }}>영세·중소 가맹점 우대율 적용</td>
              </tr>
              <tr>
                <td style={{ padding: '8px 6px', fontWeight: 700 }}>부가가치세</td>
                <td style={{ padding: '8px 6px' }}>일반 10% / 간이 감면</td>
                <td style={{ padding: '8px 6px' }}>매입 세금계산서 수취 시 공제</td>
              </tr>
            </tbody>
          </table>

          <ul style={{ margin: '12px 0 0', paddingLeft: 18, fontSize: 12, color: '#4e5968', lineHeight: 1.75 }}>
            <li><strong>객단가 방어:</strong> 배달비는 주문 금액과 무관하게 고정으로 빠져나가므로, 사이드·음료 결합 세트로 최소 주문 객단가를 3,000원만 올려도 실질 마진율이 눈에 띄게 개선됩니다.</li>
            <li><strong>배달비·공과금 지원금 병행:</strong> 영세 소상공인 대상 배달·택배비 지원사업이나 경영안정 바우처를 활용하면 고정비 지출을 줄일 수 있습니다.</li>
          </ul>
        </article>
      </main>

      <footer style={{ marginTop: 'auto', padding: '18px 20px 28px', backgroundColor: '#f8fafc', borderTop: '1px solid #e5e8eb', fontSize: 11, color: '#8b95a1', lineHeight: 1.6 }}>
        <div>본 계산 결과는 경영 참고용 추정치이며, 실제 세액은 업종별 부가가치율 및 매입 공제 내역에 따라 달라질 수 있습니다.</div>
        <div style={{ display: 'flex', gap: 12, marginTop: 8, fontWeight: 700 }}>
          <Link href="/" style={{ color: '#4e5968', textDecoration: 'none' }}>지원금 조회</Link>
          <span>·</span>
          <Link href="/ai-store" style={{ color: '#4e5968', textDecoration: 'none' }}>AI 가게 진단</Link>
          <span>·</span>
          <Link href="/about" style={{ color: '#4e5968', textDecoration: 'none' }}>서비스 소개</Link>
          <span>·</span>
          <Link href="/privacy" style={{ color: '#4e5968', textDecoration: 'none' }}>개인정보처리방침</Link>
        </div>
      </footer>
    </div>
  );
}
