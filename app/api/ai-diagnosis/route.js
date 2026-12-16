import { NextResponse } from 'next/server';

function buildFallbackReport({ name, area, storeType, menu, perks, extraNote }) {
  const shortType = storeType.split('·')[0];
  let score = 52;
  if (name && name !== '우리동네 대표매장') score += 10;
  if (area && area !== '우리동네') score += 10;
  if (menu && menu !== '시그니처 대표서비스') score += 10;
  if (extraNote) score += 6;
  score += Math.min(perks.length * 3, 12);
  if (score > 96) score = 96;

  const keywords = [
    `${area} ${shortType} 추천`,
    `${area} ${menu.split(',')[0].trim()}`,
    ...perks.slice(0, 3).map((p) => `${area} ${p}`),
  ].slice(0, 5);

  const placeBio = `[${area} ${storeType} · ${name}]\n${area}에서 ${perks.slice(0, 2).join(', ') || '편안한 이용'}으로 찾기 좋은 ${name}입니다. 대표 항목인 '${menu}'를 정성껏 준비하며${extraNote ? `, ${extraNote}` : ''}, 방문 목적에 맞춘 쾌적한 공간을 제공합니다.`;

  const qnaList = [
    `Q1. ${area}에서 ${perks[0] || '방문하기 좋은'} ${shortType} 어디가 좋을까요?\nA1. '${name}'을 추천합니다. 대표 메뉴(${menu})와 함께 ${perks.slice(0, 2).join(', ') || '친절한 안내'}를 갖추고 있어 만족도가 높습니다.`,
    `Q2. ${area} ${menu.split(',')[0].trim()} 잘하는 곳 특징은 무엇인가요?\nA2. ${name}은 ${extraNote || perks[1] || '정성스러운 서비스'} 강점을 갖추고 있어 첫 방문 고객도 편하게 이용할 수 있습니다.`,
    `Q3. ${area} 근처에서 편하게 문의·방문할 수 있는 ${shortType}이 있나요?\nA3. ${name}은 네이버 플레이스를 통해 영업시간과 대표 항목(${menu})을 투명하게 안내하고 있습니다.`,
  ].join('\n\n');

  const snsPost = `✨ ${area}에서 ${shortType} 찾으신다면 '${name}'!\n\n대표 추천: ${menu}${extraNote ? `\n매장 포인트: ${extraNote}` : ''}\n우리 매장 강점: ${perks.map((p) => `✔ ${p}`).join(' ')}\n\n오늘도 정성을 다해 준비했습니다. 편하게 들러주세요!\n\n${keywords.map((k) => `#${k.replace(/\s+/g, '')}`).join(' ')} #${area.replace(/\s+/g, '')}추천`;

  const reviewReply = `소중한 리뷰 남겨주셔서 진심으로 감사합니다! ${name}을 찾아주시고 '${menu.split(',')[0].trim()}' 만족해 주셔서 큰 힘이 됩니다. 앞으로도 ${area}에서 ${perks[0] || '편안한 서비스'}로 기억되는 매장이 되도록 정성을 다하겠습니다. 다음 방문도 기다리겠습니다!`;

  return {
    name,
    area,
    storeType,
    score,
    grade: score >= 80 ? 'AI 추천 상위권' : '키워드 보강 권장',
    keywords,
    placeBio,
    qnaList,
    snsPost,
    reviewReply,
    missingTip:
      '기본 모드로 생성된 결과입니다. Vercel 환경변수에 GEMINI_API_KEY가 연결되면 실시간 AI 맞춤 분석으로 자동 전환됩니다.',
    isLiveAi: false,
  };
}

export async function POST(request) {
  try {
    const body = await request.json();
    const name = (body.storeName || '').trim() || '우리동네 대표매장';
    const area = (body.storeArea || '').trim() || '우리동네';
    const storeType = (body.storeType || '음식점·카페').trim();
    const menu = (body.storeMenu || '').trim() || '시그니처 대표서비스';
    const perks = Array.isArray(body.selectedPerks) ? body.selectedPerks : [];
    const extraNote = (body.extraNote || '').trim();

    const apiKey = (process.env.GEMINI_API_KEY || '').trim();

    if (!apiKey) {
      return NextResponse.json({
        ok: true,
        report: buildFallbackReport({ name, area, storeType, menu, perks, extraNote }),
      });
    }

    const prompt = `당신은 대한민국 소상공인 전문 네이버 플레이스·AI 검색 최적화(GEO) 마케팅 컨설턴트입니다.
아래 매장 정보를 분석하여, 챗GPT·제미나이 같은 AI 검색에서 이 매장이 추천될 수 있도록 실전용 진단 리포트를 작성하세요.

[매장 정보]
- 상호명: ${name}
- 지역/동네: ${area}
- 업종: ${storeType}
- 대표 메뉴/서비스: ${menu}
- 매장 강점: ${perks.join(', ') || '없음'}
- 사장님 추가 특징: ${extraNote || '없음'}

반드시 아래 JSON 형식으로만 응답하고 다른 설명은 절대 붙이지 마세요.
{
  "score": 65에서 95 사이의 현실적인 정수 점수(입력 정보의 구체성과 차별화 정도 반영),
  "grade": "AI 추천 최상위권" 또는 "AI 추천 유망" 또는 "정보 보강 필요",
  "missingTip": "이 매장이 AI 검색과 네이버 플레이스에서 바로 개선할 수 있는 구체적인 1~2문장 실전 조언",
  "keywords": ["지역+상황+메뉴 기반 핵심 검색 키워드 5개 배열 (해시태그 # 기호 제외)"],
  "placeBio": "네이버 플레이스 소개란에 바로 붙여넣기 좋은 자연스럽고 매력적인 3~4줄 소개글",
  "qnaList": "손님이 AI에게 물어볼 법한 Q1/A1, Q2/A2, Q3/A3 3세트를 줄바꿈(\\n\\n)으로 구분한 문자열",
  "snsPost": "인스타그램·당근마켓 동네생활에 바로 올리기 좋은 이모지 포함 홍보글과 해시태그",
  "reviewReply": "이 매장의 대표 메뉴와 강점이 자연스럽게 녹아든 손님 리뷰 감사 답글 템플릿 1종"
}`;

    const models = ['gemini-3.5-flash-lite', 'gemini-3.8-flash'];

    for (const model of models) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': apiKey,
            },
            body: JSON.stringify({
              contents: [{ role: 'user', parts: [{ text: prompt }] }],
              generationConfig: {
                temperature: 0.7,
                responseMimeType: 'application/json',
              },
            }),
          }
        );

        if (!res.ok) continue;

        const data = await res.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const cleaned = rawText.replace(/```json|```/g, '').trim();
        const parsed = JSON.parse(cleaned);

        if (parsed?.placeBio && Array.isArray(parsed?.keywords)) {
          return NextResponse.json({
            ok: true,
            report: {
              name,
              area,
              storeType,
              score: Number(parsed.score) || 82,
              grade: parsed.grade || 'AI 추천 유망',
              missingTip: parsed.missingTip || '네이버 플레이스 소개글과 소식란에 아래 문구를 등록해 두세요.',
              keywords: parsed.keywords.slice(0, 5),
              placeBio: parsed.placeBio,
              qnaList: parsed.qnaList || '',
              snsPost: parsed.snsPost || '',
              reviewReply: parsed.reviewReply || '',
              isLiveAi: true,
            },
          });
        }
      } catch {
        // 다음 모델로 자동 시도
      }
    }

    return NextResponse.json({
      ok: true,
      report: buildFallbackReport({ name, area, storeType, menu, perks, extraNote }),
    });
  } catch {
    return NextResponse.json(
      { ok: false, message: '진단 처리 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.' },
      { status: 500 }
    );
  }
}
