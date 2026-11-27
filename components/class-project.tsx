import Link from 'next/link'
import { ArrowUpRight, BookOpen, Globe2, ArrowRight } from 'lucide-react'
import { getProject } from '@/lib/projects'

// 수업 프로젝트(my-app)는 이 계정의 포트폴리오에만 표시합니다.
// 다른 회원의 대시보드·공개 포트폴리오에는 나타나지 않습니다.
export const CLASS_PROJECT_OWNER_ID = '6ace085b29c6506876390947'

export function isClassProjectOwner(userId: string) {
  return userId === CLASS_PROJECT_OWNER_ID
}

// 기술 스택과 기능 목록은 프로젝트 페이지(lib/projects.ts)와 같은 데이터를 씁니다.
const MY_APP = getProject('my-app')!
const STACK = MY_APP.stack
const FEATURES = MY_APP.highlights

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
        <Link href="/projects" className="text-link class-project-more">
          다른 프로젝트 보기<ArrowRight size={15} />
        </Link>
      </div>
    </section>
  )
}
