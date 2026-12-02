// GitHub(hongwoo0516-commits)에 올린 프로젝트 정리.
// 내용은 각 저장소의 파일과 커밋 기록을 바탕으로 작성했습니다.

export type Project = {
  slug: string
  title: string
  subtitle: string
  course: string
  semester: string
  period: string
  kind: '개인' | '팀'
  summary: string
  stack: string[]
  repo: string
  site?: string
  highlights: string[]
  work: string[]
  team?: string
}

export const PROJECTS: Project[] = [
  {
    slug: 'utiu',
    title: 'UTiU',
    subtitle: '배움을 기록하는 학습 포트폴리오',
    course: '개인 프로젝트',
    semester: '2026년 2학기',
    period: '2026.10 ~ 현재',
    kind: '개인',
    summary:
      '오늘 배운 내용을 기록하고, 공개를 선택한 기록만 모아 개인 포트폴리오로 공유하는 서비스입니다. 지금 보고 있는 이 사이트입니다.',
    stack: ['Next.js 16', 'React 19', 'TypeScript', 'MongoDB · Mongoose', 'Auth.js v5', 'Zod', 'Playwright'],
    repo: 'https://github.com/hongwoo0516-commits/UTiU',
    site: 'https://utiu.vercel.app',
    highlights: [
      '회원가입·로그인과 MongoDB에 저장되는 인증 시도 횟수 제한',
      '학습 기록 작성·수정·삭제와 공개/비공개 설정',
      '공개 기록만 모아 보여 주는 개인 포트폴리오 페이지와 링크 복사',
      '일반 글·공지를 나눈 게시판과 페이지 이동',
      'Playwright로 회원가입부터 권한 차단까지 확인하는 E2E 테스트',
    ],
    work: [
      '서비스 기획부터 화면, 서버, 데이터베이스까지 혼자 구현',
      '다른 사람의 기록을 수정·삭제할 수 없도록 서버에서 소유자 확인',
      'GitHub와 Vercel을 연결해 main 브랜치에 push하면 자동 배포되도록 구성',
    ],
  },
  {
    slug: 'my-app',
    title: '쇼핑몰 웹 서비스',
    subtitle: '보안을 중심으로 설계한 풀스택 쇼핑몰',
    course: '웹서버보안프로그래밍',
    semester: '2026년 2학기',
    period: '2026.09 ~ 2026.11',
    kind: '개인',
    summary:
      '회원가입·로그인부터 상품 조회, 장바구니, 주문, 공지사항까지 구현한 풀스택 쇼핑몰입니다. 서버에서 권한과 가격을 다시 확인하는 등 웹 서버 보안을 중심으로 설계했습니다.',
    stack: ['Next.js 16', 'React 19', 'TypeScript', 'MongoDB · Mongoose', 'Auth.js v5', 'Tailwind CSS 4'],
    repo: 'https://github.com/hongwoo0516-commits/my-app',
    site: 'https://my-app-beta-five-89.vercel.app/',
    highlights: [
      'bcrypt 비밀번호 해시와 Auth.js 세션 기반 회원가입·로그인',
      '로그인 시도 횟수 제한(Rate Limit)으로 무차별 대입 방지',
      '상품 목록·상세 조회와 쿠키 기반 장바구니(가격은 서버에서 재조회)',
      '주문 생성·주문 내역 조회, 본인 주문만 열람 가능',
      '로그인 사용자만 작성할 수 있는 공지사항 게시판',
      '미들웨어와 페이지 양쪽에서 세션을 확인하는 심층 방어',
    ],
    work: [
      '수업 주차별 실습을 하나의 쇼핑몰 서비스로 이어서 구현',
      '쿠키에는 상품 ID와 수량만 저장해 가격 조작을 막도록 설계',
      'Vercel에 배포해 실제로 동작하는 사이트로 공개',
    ],
  },
  {
    slug: 'tandanji',
    title: '탄단지 계산기',
    subtitle: '식단과 영양을 기록하는 팀 헬스케어 서비스',
    course: '웹서버보안프로그래밍 · 팀 프로젝트',
    semester: '2026년 2학기',
    period: '2026.10 ~ 2026.11',
    kind: '팀',
    summary:
      '성별, 나이, 키, 체중과 활동량으로 나에게 맞는 하루 칼로리와 탄수화물·단백질·지방(탄단지) 목표를 계산하고, 식단을 기록해 목표와 비교할 수 있는 서비스입니다. 곰 코치가 안내하는 3D 운동 공간으로 시작합니다.',
    stack: ['Next.js 16', 'React 19', 'TypeScript', 'MongoDB · Mongoose', 'Auth.js v5', 'Tailwind CSS 4', 'Three.js'],
    repo: 'https://github.com/hellovkd/JBU-Web-programing-team-project',
    highlights: [
      '신체 정보와 활동량으로 하루 칼로리·탄단지 목표 계산과 기록',
      '공공데이터 식품영양성분 API로 음식 검색, 자주 먹는 음식 등록',
      '끼니별 식단 기록과 1일·7일·30일 식단 통계',
      '남은 영양소를 바탕으로 한 식단 추천',
      'Three.js로 만든 곰 코치의 3D 운동 공간 첫 화면',
      'Auth.js 회원가입·로그인과 본인 기록만 조회하는 권한 확인',
    ],
    work: [
      '팀원으로 참여',
      '기능별 폴더(목표·영양·식단·추천·통합)로 나누어 협업',
    ],
    team: '팀 프로젝트',
  },
  {
    slug: 'web-pedia-final',
    title: 'Web-Pedia 2.0',
    subtitle: '웹 개발 문법과 보안 백과사전',
    course: '웹프로그래밍 · 기말 팀 프로젝트',
    semester: '2026년 1학기',
    period: '2026.06',
    kind: '팀',
    summary:
      '중간 프로젝트 Web-Pedia를 확장해, 웹 문법과 보안 지식을 읽는 데서 끝나지 않고 퀴즈와 실습으로 직접 확인할 수 있게 만든 학습 사이트입니다.',
    stack: ['HTML', 'CSS', 'JavaScript', 'Vercel'],
    repo: 'https://github.com/hongwoo0516-commits/Team-final',
    site: 'https://team-final-livid.vercel.app',
    highlights: [
      '코드로 보는 웹 핵심 문법 정리',
      'XSS·SQL Injection 공격 흐름과 실시간 Sandbox 실습',
      'OWASP Top 10과 시큐어 코딩 정리',
      '퀴즈, 오답노트, 즐겨찾기로 복습할 수 있는 학습 기능',
      '로그인·회원가입 화면과 라이트/다크 화면 전환',
    ],
    work: [
      '팀원으로 참여',
      '팀 결과물을 GitHub 저장소에 올리고 Vercel로 배포',
    ],
    team: '4인 팀 프로젝트',
  },
  {
    slug: 'final-portfolio',
    title: '개인 포트폴리오 사이트',
    subtitle: '한 학기를 정리한 기말고사 포트폴리오',
    course: '웹프로그래밍 · 기말고사',
    semester: '2026년 1학기',
    period: '2026.06',
    kind: '개인',
    summary:
      '1학기 동안 공부한 내용과 결과물, 팀 프로젝트, 팀원, 개인 링크를 한 페이지에 정리한 포트폴리오 사이트입니다.',
    stack: ['HTML', 'CSS', 'JavaScript'],
    repo: 'https://github.com/hongwoo0516-commits/final-exam',
    highlights: [
      '자기소개와 이번 학기에 공부한 내용',
      '기말고사 결과물과 팀 프로젝트 소개',
      '팀원 소개와 나의 링크 모음',
    ],
    work: [
      'HTML·CSS·JavaScript로 한 페이지 포트폴리오를 직접 구성',
      '섹션별로 이동하는 단일 페이지 구조로 제작',
    ],
  },
  {
    slug: 'web-pedia',
    title: 'Web-Pedia',
    subtitle: '웹의 모든 것을 정리한 백과사전',
    course: '웹프로그래밍 · 중간 팀 프로젝트',
    semester: '2026년 1학기',
    period: '2026.04',
    kind: '팀',
    summary:
      '웹 표준 문법과 전공자가 꼭 알아야 할 웹 보안 취약점, 방어 전략을 한곳에 모아 정리한 팀 프로젝트입니다. Web-Pedia는 웹(Web)과 백과사전(Encyclopedia)을 합친 이름입니다.',
    stack: ['HTML', 'CSS', 'JavaScript'],
    repo: 'https://github.com/hongwoo0516-commits/MIDMID',
    highlights: [
      'HTML/CSS 기초와 핵심 문법 소개',
      'XSS, SQL Injection 등 대표 공격 원리 소개',
      'OWASP Top 10 정리',
      '실무적인 보안 코딩 습관과 대응 방안(Secure Coding)',
      '팀원과 프로젝트를 소개하는 팀 페이지',
    ],
    work: [
      '팀원으로 참여',
      '팀 결과물을 GitHub 저장소에 올려 공유',
    ],
    team: '4인 팀 프로젝트 · 팀장 함유진',
  },
  {
    slug: 'web-portfolio',
    title: '웹 프로그래밍 개인 포트폴리오',
    subtitle: '실습 결과물을 모은 다중 페이지 포트폴리오',
    course: '웹프로그래밍',
    semester: '2026년 1학기',
    period: '2026.04',
    kind: '개인',
    summary:
      '개발 환경, 학습 내용, 활동 채널, HTML 실습 결과물, 폼과 JavaScript 실습 결과물을 페이지별로 나누어 정리한 포트폴리오입니다.',
    stack: ['HTML', 'CSS', 'JavaScript', 'Vercel'],
    repo: 'https://github.com/hongwoo0516-commits/team1',
    highlights: [
      '개발 환경과 주요 설치 도구 정리',
      '학습 내용과 활동 채널 소개',
      'HTML 실습: 연락처·인적사항, 강의 시간표 표 만들기',
      '입력 폼 양식과 JavaScript 동적 제어 실습',
    ],
    work: [
      '주제별로 페이지를 나누고 공통 스타일시트로 디자인 통일',
      '수업 실습 결과물을 하나의 사이트로 묶어 정리',
    ],
  },
  {
    slug: 'web-demo',
    title: '웹프로그래밍 데모',
    subtitle: 'HTML 기본 요소를 익힌 첫 웹사이트',
    course: '웹프로그래밍',
    semester: '2026년 1학기',
    period: '2026.03',
    kind: '개인',
    summary:
      '소개, 연락처, 입력 폼, 이미지·오디오 같은 HTML 기본 요소를 페이지별로 연습하며 만든 첫 웹사이트입니다.',
    stack: ['HTML', 'CSS', 'JavaScript', 'Vercel'],
    repo: 'https://github.com/hongwoo0516-commits/hcj1',
    site: 'https://hcj1-ecru.vercel.app',
    highlights: [
      '소개(about)·연락처(contact) 페이지',
      '입력 폼(form) 실습',
      '이미지와 오디오를 넣은 미디어 페이지',
    ],
    work: [
      'Git으로 버전을 관리하며 페이지를 추가·정리',
      'merge 충돌을 직접 해결하고 Vercel로 배포',
    ],
  },
]

export function getProject(slug: string) {
  return PROJECTS.find((project) => project.slug === slug)
}

// PROJECTS는 최신순이라, 뒤집은 다음 시작한 달('2026.10 ~ 현재'의 2026.10)로 정렬합니다.
// 시작한 달이 같으면 목록에서 아래에 있던 것을 먼저 한 것으로 봅니다.
export const CHRONOLOGICAL = [...PROJECTS].reverse().sort((a, b) => a.period.slice(0, 7).localeCompare(b.period.slice(0, 7)))
