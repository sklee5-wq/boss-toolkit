export const metadata = {
  title: '배달앱·카드 수수료 마진 계산기 (간이·일반과세자 부가세 반영) | 사장님 10초 툴킷',
  description:
    '판매가와 재료 원가, 배달앱 중개수수료, 배달비, 간이·일반과세자 부가세를 반영해 주문 1건당 실제 순수익과 마진율을 10초 만에 계산하세요.',
  openGraph: {
    title: '배달앱 · 카드 수수료 실제 순수익 계산기',
    description: '재료비·수수료·배달비·부가세 제외하고 1건당 진짜 남는 마진 바로 확인하기',
  },
};

export default function MarginLayout({ children }) {
  return children;
}
