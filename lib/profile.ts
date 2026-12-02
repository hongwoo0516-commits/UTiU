// 소개 페이지(/about)에 들어가는 나에 대한 정보입니다.
// 비어 있는 항목은 화면에 나오지 않으니, 원하는 것만 채우면 됩니다.

export type Profile = {
  name: string
  /** 한 줄 소개 (제목 아래 큰 글씨) */
  headline: string
  /** 나를 보여 주는 키워드 카드. icon은 code · users · shield · rocket 중 하나 */
  strengths: { icon: 'code' | 'users' | 'shield' | 'rocket'; label: string; title: string; detail: string; project?: string }[]
  /** 예: 'OO대학교 OO학과' */
  school?: string
  /** 관심 있는 분야나 하고 싶은 일 */
  interests: string[]
  /** 공개해도 되는 연락처만 적어 주세요 */
  email?: string
  github: string
}

export const PROFILE: Profile = {
  name: '홍영우',
  headline: '배운 것을 직접 만들어 보며 성장하는 웹 개발자를 목표로 하고 있어요.',
  strengths: [
    { icon: 'code', label: '시작', title: '기초부터 직접', detail: 'HTML · CSS · JS로 첫 웹사이트', project: 'web-demo' },
    { icon: 'users', label: '협업', title: '팀 프로젝트', detail: '식단·영양 관리 서비스 탄단지', project: 'tandanji' },
    { icon: 'shield', label: '보안', title: '서버에서 다시 확인', detail: '권한 · 가격을 검증하는 쇼핑몰', project: 'my-app' },
    { icon: 'rocket', label: '풀스택', title: '기획부터 배포까지', detail: 'UTiU를 혼자 만들고 운영', project: 'utiu' },
  ],
  school: '',
  interests: [],
  email: '',
  github: 'https://github.com/hongwoo0516-commits',
}
