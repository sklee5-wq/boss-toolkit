import { NextResponse } from 'next/server';

const FALLBACK_GRANTS = [
  {
    id: 'g-1',
    title: '소상공인 경영안정 바우처 및 공과금·임대료 부담 완화 지원',
    org: '중소벤처기업부 · 소상공인시장진흥공단',
    deadline: '상시 / 예산 소진 시',
    amount: '최대 50만 원 ~ 바우처 지원',
    summary: '영세·간이과세 소상공인의 전기·가스요금 및 고정 운영비 부담을 줄여주는 핵심 지원사업입니다.',
    regions: ['전국'],
    industries: ['전업종'],
    stages: ['전체', '초기창업(3년이내)', '기존사업자(3년이상)', '1인사업자'],
    taxTypes: ['간이과세자', '일반과세자'],
    url: 'https://www.sbiz24.kr',
  },
  {
    id: 'g-2',
    title: '스마트상점 기술보급 (키오스크 · 테이블오더 · 무인출입시스템)',
    org: '소상공인시장진흥공단',
    deadline: '분기별 모집 공고 확인',
    amount: '도입 비용의 50~70% 국비 지원',
    summary: '매장 내 배리어프리 키오스크, 테이블오더, 무인 출입·결제 시스템 및 스마트 미러 도입 비용을 지원합니다.',
    regions: ['전국'],
    industries: ['음식점·카페', '도소매·편의점', '미용·뷰티', '숙박·공간·무인', '헬스·운동·레저'],
    stages: ['전체', '초기창업(3년이내)', '기존사업자(3년이상)', '1인사업자'],
    taxTypes: ['일반과세자', '간이과세자'],
    url: 'https://www.sbiz.or.kr/smst/index.do',
  },
  {
    id: 'g-3',
    title: '소상공인 온라인 판로지원 (쇼핑몰 상세페이지 · 라이브커머스 · 광고비)',
    org: '중소기업유통센터 (판판대로)',
    deadline: '수시 모집',
    amount: '최대 200만 원 상당 마케팅 지원',
    summary: '스마트스토어·온라인몰 입점, 라이브커머스, 홍보 영상 및 상세페이지 제작 비용을 패키지로 지원합니다.',
    regions: ['전국'],
    industries: ['온라인·쇼핑몰', '도소매·편의점', '음식점·카페', '제조·정비·기술'],
    stages: ['전체', '초기창업(3년이내)', '기존사업자(3년이상)', '1인사업자'],
    taxTypes: ['일반과세자', '간이과세자'],
    url: 'https://fanfandaero.kr',
  },
  {
    id: 'g-4',
    title: '소공인 특화자금 및 작업환경 개선·스마트공방 기술보급',
    org: '중소벤처기업부 · 소상공인시장진흥공단',
    deadline: '연중 순차 모집',
    amount: '설비·환경개선 최대 1,000만 원~',
    summary: '상시근로자 10인 미만 제조업·공방·수리·기술 업종의 노후 설비 교체 및 스마트 공정 도입을 지원합니다.',
    regions: ['전국'],
    industries: ['제조·정비·기술', '학원·교육·공방'],
    stages: ['전체', '기존사업자(3년이상)', '1인사업자'],
    taxTypes: ['일반과세자', '간이과세자'],
    url: 'https://www.sbiz24.kr',
  },
  {
    id: 'g-5',
    title: '청년·초기창업 소상공인 사업화 자금 및 임차료·인테리어 지원',
    org: '중소벤처기업부 · 각 광역·기초 지자체',
    deadline: '반기별 순차 모집',
    amount: '최대 1,000만 원 ~ 2,000만 원',
    summary: '창업 3년 이내 초기 소상공인의 브랜드 개발, 시제품 제작, 매장 환경 개선 및 초기 운영자금을 지원합니다.',
    regions: ['전국'],
    industries: ['전업종'],
    stages: ['전체', '초기창업(3년이내)', '1인사업자'],
    taxTypes: ['일반과세자', '간이과세자'],
    url: 'https://www.bizinfo.go.kr',
  },
  {
    id: 'g-6',
    title: '1인 자영업자 고용보험료 및 노란우산공제 희망장려금 지원',
    org: '소상공인시장진흥공단 · 각 시·도 지자체',
    deadline: '연중 상시 신청',
    amount: '보험료 최대 80% 환급 + 월 장려금',
    summary: '직원 없는 1인 소상공인이 고용보험과 노란우산공제에 가입할 경우 납입 보험료의 상당 부분을 환급해 줍니다.',
    regions: ['전국'],
    industries: ['전업종', '병의원·반려동물'],
    stages: ['전체', '초기창업(3년이내)', '기존사업자(3년이상)', '1인사업자'],
    taxTypes: ['간이과세자', '일반과세자', '면세사업자'],
    url: 'https://www.8899.or.kr',
  },
  {
    id: 'g-7',
    title: '지역 관광·숙박·체험형 소상공인 디지털 전환 및 시설개선',
    org: '문화체육관광부 · 한국관광공사 · 지자체',
    deadline: '공고별 상이',
    amount: '시설·홍보비 최대 1,500만 원',
    summary: '숙박업, 공간대여, 공방 체험, 레저·운동 시설의 예약 시스템 구축 및 노후 편의시설 개선을 지원합니다.',
    regions: ['전국'],
    industries: ['숙박·공간·무인', '학원·교육·공방', '헬스·운동·레저'],
    stages: ['전체', '기존사업자(3년이상)'],
    taxTypes: ['일반과세자', '간이과세자'],
    url: 'https://www.bizinfo.go.kr',
  },
  {
    id: 'g-8',
    title: '희망리턴패키지 경영개선 및 재기사업화 자금',
    org: '중소벤처기업부 · 소상공인시장진흥공단',
    deadline: '연중 순차 모집',
    amount: '최대 2,000만 원 (자부담 일부)',
    summary: '매출 감소 또는 업종 전환·폐업 후 재창업을 준비하는 소상공인에게 전문가 컨설팅과 사업화 자금을 지원합니다.',
    regions: ['전국'],
    industries: ['전업종'],
    stages: ['전체', '기존사업자(3년이상)', '1인사업자'],
    taxTypes: ['간이과세자', '일반과세자', '휴·폐업자'],
    url: 'https://www.sbiz.or.kr/nhrp/main.do',
  },
];

const REGION_KEYWORDS = [
  ['서울', /서울/],
  ['경기', /경기/],
  ['인천', /인천/],
  ['부산', /부산/],
  ['대구', /대구/],
  ['광주', /광주/],
  ['대전', /대전/],
  ['울산', /울산/],
  ['세종', /세종/],
  ['강원', /강원/],
  ['충북', /충북|충청북/],
  ['충남', /충남|충청남/],
  ['전북', /전북|전라북/],
  ['전남', /전남|전라남/],
  ['경북', /경북|경상북/],
  ['경남', /경남|경상남/],
  ['제주', /제주/],
];

function extractMetadata(text) {
  const regions = [];
  for (const [label, regex] of REGION_KEYWORDS) {
    if (regex.test(text)) regions.push(label);
  }
  if (regions.length === 0) regions.push('전국');

  const industries = ['전업종'];
  if (/음식|식당|카페|외식|식품/.test(text)) industries.push('음식점·카페');
  if (/도소매|상점|점포|유통|전통시장|편의점/.test(text)) industries.push('도소매·편의점');
  if (/온라인|쇼핑몰|이커머스|판로|수출/.test(text)) industries.push('온라인·쇼핑몰');
  if (/미용|뷰티|서비스/.test(text)) industries.push('미용·뷰티');
  if (/교육|학원|공방|문화/.test(text)) industries.push('학원·교육·공방');
  if (/체육|헬스|운동|레저|스포츠/.test(text)) industries.push('헬스·운동·레저');
  if (/숙박|관광|무인|공간/.test(text)) industries.push('숙박·공간·무인');
  if (/제조|소공인|공장|기술|정비/.test(text)) industries.push('제조·정비·기술');
  if (/병원|의료|약국|반려|동물/.test(text)) industries.push('병의원·반려동물');

  const stages = ['전체'];
  if (/초기|창업|예비|신규|청년/.test(text)) stages.push('초기창업(3년이내)');
  if (/기존|경영안정|도약|고도화|전환/.test(text)) stages.push('기존사업자(3년이상)');
  if (/1인|영세|소상공인/.test(text)) stages.push('1인사업자');
  if (stages.length === 1) {
    stages.push('초기창업(3년이내)', '기존사업자(3년이상)', '1인사업자');
  }

  return {
    regions,
    industries: Array.from(new Set(industries)),
    stages: Array.from(new Set(stages)),
  };
}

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
    const endpoint = `https://apis.data.go.kr/1421000/bizinfo/pblancList?serviceKey=${serviceKey}&pageNo=1&numOfRows=25&type=json`;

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
        const mapped = rawItems.slice(0, 20).map((item, idx) => {
          const title = item.pblancNm || item.title || '중소벤처기업부 지원사업 공고';
          const org = item.jrsdInsttNm || item.excInsttNm || '중소벤처기업부 · 기업마당';
          const cleanSummary = (item.bsnsSumryCn || '상세 지원 조건과 신청 서류는 기업마당 원문 공고에서 바로 확인하실 수 있습니다.')
            .replace(/<[^>]*>?/gm, '')
            .slice(0, 110);

          const meta = extractMetadata(`${title} ${org} ${cleanSummary}`);

          return {
            id: `live-${idx}`,
            title,
            org,
            deadline: item.reqstBeginEndDe || item.rceptPd || '공고문 확인',
            amount: item.pldirSportRealmLclasCodeNm || '정책자금 · 지원사업',
            summary: cleanSummary,
            regions: meta.regions,
            industries: meta.industries,
            stages: meta.stages,
            taxTypes: ['일반과세자', '간이과세자'],
            url: item.pblancUrl
              ? item.pblancUrl.startsWith('http')
                ? item.pblancUrl
                : `https://www.bizinfo.go.kr${item.pblancUrl}`
              : 'https://www.bizinfo.go.kr',
            isLive: true,
          };
        });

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
