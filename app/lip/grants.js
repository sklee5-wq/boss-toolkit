export const REGION_LIST = [
  { slug: 'seoul', name: '서울', fullName: '서울특별시', localOrg: '서울신용보증재단 · 서울시 자영업지원센터', tip: '서울시 자영업자 생존자금·임대료 지원 및 자치구별 경영안정자금 공고를 함께 확인하세요.' },
  { slug: 'gyeonggi', name: '경기', fullName: '경기도', localOrg: '경기도시장상권진흥원 · 경기신용보증재단', tip: '경기도 소상공인 경영환경개선사업(간판·인테리어·POS 지원)은 시·군별 공고 일정이 다르므로 수시 확인이 유리합니다.' },
  { slug: 'incheon', name: '인천', fullName: '인천광역시', localOrg: '인천신용보증재단 · 인천소상공인서민금융복지지원센터', tip: '인천 이음카드 연계 프로모션 및 경영환경개선 지원사업을 우선 확인해 보세요.' },
  { slug: 'busan', name: '부산', fullName: '부산광역시', localOrg: '부산경제진흥원 · 부산신용보증재단', tip: '부산시 소상공인 특별자금 및 동백전 연계 마케팅 지원사업 활용도가 높습니다.' },
  { slug: 'daegu', name: '대구', fullName: '대구광역시', localOrg: '대구전통시장진흥재단 · 대구신용보증재단', tip: '대구시 경영안정자금 이차보전(이자 지원)과 스마트상점 보급 사업을 함께 점검하세요.' },
  { slug: 'gwangju', name: '광주', fullName: '광주광역시', localOrg: '광주경제진흥상생일자리재단 · 광주신용보증재단', tip: '광주시 소상공인 특례보증 및 배달수수료·공공배달앱 지원 혜택을 확인하세요.' },
  { slug: 'daejeon', name: '대전', fullName: '대전광역시', localOrg: '대전일자리경제진흥원 · 대전신용보증재단', tip: '대전시 영세 소상공인 임대료·인건비 지원 및 경영개선 자금 공고가 정기적으로 열립니다.' },
  { slug: 'ulsan', name: '울산', fullName: '울산광역시', localOrg: '울산경제일자리진흥원 · 울산신용보증재단', tip: '울산시 소상공인 경영안정자금 이자 차액 보전과 시설개선 사업을 우선 살펴보세요.' },
  { slug: 'sejong', name: '세종', fullName: '세종특별자치시', localOrg: '세종일자리경제진흥원 · 세종신용보증재단', tip: '세종시 상가 공실 완화 창업 지원 및 여민전 연계 소상공인 혜택을 확인하세요.' },
  { slug: 'gangwon', name: '강원', fullName: '강원특별자치도', localOrg: '강원특별자치도경제진흥원 · 강원신용보증재단', tip: '강원도 관광·외식업 시설개선 및 시·군별 소상공인 시설환경 개선 보조금 비중이 높습니다.' },
  { slug: 'chungbuk', name: '충북', fullName: '충청북도', localOrg: '충북기업진흥원 · 충북신용보증재단', tip: '충북도 소상공인 육성자금(이차보전)과 청주·음성·진천·충주 등 시·군별 점포환경개선 지원사업을 함께 확인하세요.' },
  { slug: 'chungnam', name: '충남', fullName: '충청남도', localOrg: '충남경제진흥원 · 충남신용보증재단', tip: '충남도 소상공인 경영정상화 자금 및 시·군별 노후 시설 개선 지원 공고를 점검하세요.' },
  { slug: 'jeonbuk', name: '전북', fullName: '전북특별자치도', localOrg: '전북경제통상진흥원 · 전북신용보증재단', tip: '전북 소상공인 카드수수료 지원 및 희망더드림 특례보증 사업을 확인해 보세요.' },
  { slug: 'jeonnam', name: '전남', fullName: '전라남도', localOrg: '전라남도중소기업일자리경제진흥원 · 전남신용보증재단', tip: '전남 지역 특화 관광·음식점 환경개선 및 소상공인 이자 지원 혜택을 살펴보세요.' },
  { slug: 'gyeongbuk', name: '경북', fullName: '경상북도', localOrg: '경상북도경제진흥원 · 경북신용보증재단', tip: '경북 소상공인 카드수수료 지원과 행복점포(환경개선) 육성사업 신청 시기를 챙기세요.' },
  { slug: 'gyeongnam', name: '경남', fullName: '경상남도', localOrg: '경남투자경제진흥원 · 경남신용보증재단', tip: '경남도 소상공인 정책자금 및 시·군별 소규모 경영환경개선사업을 확인해 보세요.' },
  { slug: 'jeju', name: '제주', fullName: '제주특별자치도', localOrg: '제주특별자치도경제통상진흥원 · 제주신용보증재단', tip: '제주 지역화폐(탐나는전) 가맹 혜택과 관광·식음료 소상공인 디지털 전환 지원을 확인하세요.' },
];

export function getRegionBySlug(slug) {
  return REGION_LIST.find((r) => r.slug === slug) || null;
}

export const FALLBACK_GRANTS = [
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

export async function getAllGrants() {
  const apiKey = (process.env.BIZINFO_API_KEY || '').trim();

  if (!apiKey) {
    return { source: 'curated', grants: FALLBACK_GRANTS };
  }

  try {
    const serviceKey = apiKey.includes('%') ? apiKey : encodeURIComponent(apiKey);
    const endpoint = `https://apis.data.go.kr/1421000/bizinfo/pblancList?serviceKey=${serviceKey}&pageNo=1&numOfRows=30&type=json`;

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
        const mapped = rawItems.slice(0, 25).map((item, idx) => {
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

        return {
          source: 'live+curated',
          grants: [...mapped, ...FALLBACK_GRANTS],
        };
      }
    }
  } catch (e) {
    // API 오류 시 기본 데이터로 안전하게 폴백
  }

  return { source: 'curated', grants: FALLBACK_GRANTS };
}
