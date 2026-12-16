import { Analytics } from '@vercel/analytics/next';

export const metadata = {
  metadataBase: new URL('https://boss-toolkit-eight.vercel.app'),
  title: '사장님 10초 지원금 & AI 가게 검색 진단 | 무료 자영업자 도구',
  description:
    '사업자등록번호로 내 지역·업종·과세유형에 맞는 정부 지원금을 10초 만에 조회하고, 우리 가게의 AI 검색 추천 점수와 배달 마진까지 무료로 진단하세요.',
  keywords: [
    '소상공인 지원금 조회',
    '사업자등록번호 조회',
    '간이과세자 지원금',
    'AI 가게 진단',
    '네이버 플레이스 소개글',
    '배달앱 마진 계산기',
  ],
  openGraph: {
    title: '사장님 10초 지원금 & AI 가게 검색 진단',
    description:
      '회원가입 0원 · 사업자번호로 내 지원금 찾고 우리 가게 AI 추천 점수도 10초 만에 무료로 진단해 보세요!',
    url: 'https://boss-toolkit-eight.vercel.app',
    siteName: '사장님 10초 진단 툴킷',
    locale: 'ko_KR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: '사장님 10초 지원금 & AI 가게 검색 진단',
    description: '소상공인 맞춤 정부 지원금 조회 + AI 가게 추천 점수 무료 진단',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: '#f3f5f9',
          fontFamily:
            '-apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Pretendard", "Malgun Gothic", sans-serif',
          color: '#191f28',
        }}
      >
        {children}
        <Analytics />
      </body>
    </html>
  );
}
