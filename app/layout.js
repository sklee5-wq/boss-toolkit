export const metadata = {
  title: '사장님 10초 지원금 & AI 가게 검색 진단',
  description: '사업자등록번호로 내 과세유형에 맞는 정부 지원금을 찾고, 우리 가게의 AI 검색 추천 점수를 무료로 진단하세요.',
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
      </body>
    </html>
  );
}
