import { NextResponse } from 'next/server';

const FALLBACK_GRANTS = [
  {
    id: 'g-1',
    title: '소상공인 경영안정 바우처 및 공과금·임대료 부담 완화 지원',
    org: '중소벤처기업부 · 소상공인시장진흥공단',
    deadline: '상시 / 예산 소진 시',
    amount: '최대 50만 원 ~ 바우처 지원',
    summary: '영세·간이과세 소상공인의 전기·가스요금 및 고정 운영비 부담을 줄여주는 핵심 지원사업입니다.',
    tags: ['간이과세자', '일반과세자', '전국', '전업종'],
    url: 'https://www.sbiz24.kr',
  },
  {
    id: 'g-2',
    title: '스마트상점 기술보급 (키오스크 · 테이블오더 · 서빙로봇)',
    org: '소상공인시장진흥공단',
    deadline: '분기별 모집 공고 확인',
    amount: '도입 비용의 50~70% 국비 지원',
    summary: '매장 내 배리어프리 키오스크, 테이블오더, 스마트 미러 등 디지털 기기 도입 비용을 지원합니다.',
    tags: ['일반과세자', '간이과세자', '음식점·카페', '미용·서비스', '전국'],
    url: 'https://www.sbiz.or.kr/smst/index.do',
  },
  {
    id: 'g-3',
    title: '소상공인 온라인 판로지원 (배달앱·쇼핑몰 상세페이지 및 광고비)',
    org: '중소기업유통센터 (판판대로)',
    deadline: '수시 모집',
    amount: '최대 200만 원 상당 마케팅 지원',
    summary: '온라인 스토어 입점, 라이브커머스, 홍보 영상 및 상세페이지 제작 비용을 패키지로 지원합니다.',
    tags: ['도소매·쇼핑몰', '음식점·카페', '일반과세자', '간이과세자', '전국'],
    url: 'https://fanfandaero.kr',
  },
  {
    id: 'g-4',
    title: '희망리턴패키지 경영개선 및 재기사업화 자금',
    org: '중소벤처기업부 · 소상공인시장진흥공단',
    deadline: '연중 순차 모집',
    amount: '최대 2,000만 원 (자부담 일부)',
    summary: '매출 감소 또는 업종 전환·폐업 후 재창업을 준비하는 소상공인에게 전문가 컨설팅과 사업화 자금을 지원합니다.',
    tags: ['간이과세자', '일반과세자', '휴·폐업자', '전국', '전업종'],
    url: 'https://www.sbiz.or.kr/nhrp/main.do',
  },
  {
    id: 'g-5',
    title: '1인 자영업자 고용보험료 및 노란우산공제 희망장려금 지원',
    org: '소상공인시장진흥공단 · 각 지자체',
    deadline: '연중 상시 신청',
    amount: '보험료 최대 80% 환급 + 장려금',
    summary: '1인 소상공인이 고용보험과 노란우산공제에 가입할 경우 납입 보험료의 상당 부분을 환급해 줍니다.',
    tags: ['간이과세자', '일반과세자', '면세사업자', '전국', '전업종'],
    url: 'https://www.8899.or.kr',
  },
];

export async function GET() {
  const apiKey = (process.env.BIZINFO_API_KEY || '').trim();

  if (!apiKey) {
    return NextResponse.json({
      ok: true,
      source: 'curated',
      grants: FALLBACK_GRANTS,
    });
  }

  try {
    const serviceKey = apiKey.includes('%') ? apiKey : encodeURIComponent(apiKey);
    const endpoint = `https://apis.data.go.kr/1421000/bizinfo/pblancList?serviceKey=${serviceKey}&pageNo=1&numOfRows=15&type=json`;

    const res = await fetch(endpoint, { next: { revalidate: 3600 } });
    const text = await res.text();

    if (text.trim().startsWith('{')) {
      const parsed = JSON.parse(text);
      const rawItems =
        parsed?.response?.body?.items?.item ||
        parsed?.data ||
        parsed?.jsonArray ||
        [];

      if (Array.isArray(rawItems) && rawItems.length > 0) {
        const mapped = rawItems.slice(0, 12).map((item, idx) => ({
          id: `live-${idx}`,
          title: item.pblancNm || item.title || '중소벤처기업부 지원사업 공고',
          org: item.jrsdInsttNm || item.excInsttNm || '중소벤처기업부 · 기업마당',
          deadline: item.reqstBeginEndDe || item.rceptPd || '공고문 확인',
          amount: item.pldirSportRealmLclasCodeNm || '정책자금 · 지원사업',
          summary: (item.bsnsSumryCn || '상세 지원 조건과 신청 서류는 기업마당 원문 공고에서 바로 확인하실 수 있습니다.')
            .replace(/<[^>]*>?/gm, '')
            .slice(0, 110),
          tags: ['일반과세자', '간이과세자', '전국', '전업종'],
          url: item.pblancUrl
            ? item.pblancUrl.startsWith('http')
              ? item.pblancUrl
              : `https://www.bizinfo.go.kr${item.pblancUrl}`
            : 'https://www.bizinfo.go.kr',
          isLive: true,
        }));

        return NextResponse.json({
          ok: true,
          source: 'live+curated',
          grants: [...mapped, ...FALLBACK_GRANTS],
        });
      }
    }
  } catch (e) {
    // 키 반영 대기 중이거나 일시 오류 시 기본 큐레이션 데이터로 안전하게 폴백
  }

  return NextResponse.json({
    ok: true,
    source: 'curated',
    grants: FALLBACK_GRANTS,
  });
}
