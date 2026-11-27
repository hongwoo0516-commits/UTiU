import { ArrowUpRight, BookOpen, Globe2 } from 'lucide-react'

// 수업 프로젝트(my-app)는 이 계정의 포트폴리오에만 표시합니다.
// 다른 회원의 대시보드·공개 포트폴리오에는 나타나지 않습니다.
export const CLASS_PROJECT_OWNER_ID = '6ace085b29c6506876390947'

export function isClassProjectOwner(userId: string) {
  return userId === CLASS_PROJECT_OWNER_ID
}

const STACK = ['Next.js 16', 'React 19', 'TypeScript', 'MongoDB · Mongoose', 'Auth.js v5', 'Tailwind CSS 4']

const FEATURES = [
  'bcrypt 비밀번호 해시와 Auth.js 세션 기반 회원가입·로그인',
  '로그인 시도 횟수 제한(Rate Limit)으로 무차별 대입 방지',
  '상품 목록·상세 조회와 쿠키 기반 장바구니(가격은 서버에서 재조회)',
  '주문 생성·주문 내역 조회, 본인 주문만 열람 가능',
  '로그인 사용자만 작성할 수 있는 공지사항 게시판',
  '미들웨어와 페이지 양쪽에서 세션을 확인하는 심층 방어',
]

export function ClassProject() {
  return (
    <section className="class-project" aria-labelledby="class-project-title">
      <div className="class-project-intro">
        <p className="eyebrow">CLASS PROJECT · 웹서버보안프로그래밍</p>
        <h2 id="class-project-title">수업에서 만든 프로젝트 — 쇼핑몰 웹 서비스</h2>
        <p>
          회원가입·로그인부터 상품 조회, 장바구니, 주문, 공지사항까지 구현한
          풀스택 쇼핑몰입니다. 서버에서 권한과 가격을 다시 확인하는 등 웹 서버
          보안을 중심으로 설계했습니다.
        </p>
        <div className="class-project-actions">
          <a
            href="https://github.com/hongwoo0516-commits/my-app"
            target="_blank"
            rel="noopener noreferrer"
            className="button secondary"
          >
            <BookOpen size={17} />GitHub 보기<ArrowUpRight size={16} />
          </a>
          <a
            href="https://my-app-beta-five-89.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="button primary"
          >
            <Globe2 size={17} />사이트 보기<ArrowUpRight size={16} />
          </a>
        </div>
      </div>
      <div className="class-project-detail">
        <ul className="class-project-stack" aria-label="사용 기술">
          {STACK.map((tech) => (
            <li key={tech}>{tech}</li>
          ))}
        </ul>
        <ul className="class-project-features">
          {FEATURES.map((feature) => (
            <li key={feature}>{feature}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}
