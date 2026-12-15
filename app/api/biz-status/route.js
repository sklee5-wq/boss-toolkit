import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const body = await request.json();
    const rawNo = String(body?.bizNo || '').replace(/[^0-9]/g, '');

    if (rawNo.length !== 10) {
      return NextResponse.json(
        { ok: false, message: '사업자등록번호 숫자 10자리를 정확히 입력해 주세요.' },
        { status: 400 }
      );
    }

    const apiKey = (process.env.NTS_API_KEY || '').trim();

    if (!apiKey) {
      return NextResponse.json({
        ok: true,
        demo: true,
        notice: '국세청 API 키가 아직 연결되지 않아 체험용 결과로 표시됩니다.',
        bizNo: rawNo,
        status: '계속사업자',
        statusCode: '01',
        taxType: rawNo.endsWith('2') ? '부가가치세 간이과세자' : '부가가치세 일반과세자',
        taxTypeCode: rawNo.endsWith('2') ? '02' : '01',
      });
    }

    const serviceKey = apiKey.includes('%') ? apiKey : encodeURIComponent(apiKey);
    const url = `https://api.odcloud.kr/api/nts-businessman/v1/status?serviceKey=${serviceKey}`;

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ b_no: [rawNo] }),
      cache: 'no-store',
    });

    if (!res.ok) {
      return NextResponse.json({
        ok: true,
        demo: true,
        notice: '공공데이터포털 인증키 서버 반영 대기 중(발급 후 1~2시간 소요)이라 체험용 결과로 표시됩니다.',
        bizNo: rawNo,
        status: '계속사업자',
        statusCode: '01',
        taxType: '부가가치세 간이과세자',
        taxTypeCode: '02',
      });
    }

    const data = await res.json();
    const item = data?.data?.[0];

    if (!item || !item.b_stt) {
      return NextResponse.json({
        ok: true,
        demo: false,
        bizNo: rawNo,
        status: '미등록 사업자',
        statusCode: '00',
        taxType: item?.tax_type || '국세청에 등록되지 않은 번호입니다.',
        taxTypeCode: '00',
      });
    }

    return NextResponse.json({
      ok: true,
      demo: false,
      bizNo: rawNo,
      status: item.b_stt,
      statusCode: item.b_stt_cd,
      taxType: item.tax_type || '과세유형 정보 없음',
      taxTypeCode: item.tax_type_cd || '',
    });
  } catch (error) {
    return NextResponse.json(
      { ok: false, message: '조회 중 일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.' },
      { status: 500 }
    );
  }
}
