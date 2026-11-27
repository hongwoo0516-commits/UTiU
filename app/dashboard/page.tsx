import type { Metadata } from 'next'
import Link from 'next/link'
import { Plus, ArrowUpRight, BookOpen, Globe2, LockKeyhole } from 'lucide-react'
import { getOwnLearnings, requireUser } from '@/lib/data'
import { LearningCard } from '@/components/learning-card'
import { CopyLink } from '@/components/copy-link'

export const metadata: Metadata = {
  title: '내 학습 기록',
  robots: { index: false, follow: false },
}
export default async function DashboardPage() {
  const user = await requireUser()
  const records = await getOwnLearnings(user.id)
  const publicCount = records.filter((r) => r.isPublic).length
  return (
    <div className="container dashboard dashboard-layout">
      <aside className="dashboard-side">
      <div className="page-heading">
        <div>
          <p className="eyebrow">MY LEARNING JOURNEY</p>
          <h1>기록 목록</h1>
        </div>
        <Link href="/dashboard/new" className="button primary">
          <Plus size={18} />새 기록 작성
        </Link>
      </div>
      <div className="stat-grid">
        {[
          { icon: BookOpen, label: '전체 기록', count: records.length },
          { icon: Globe2, label: '공개 기록', count: publicCount },
          {
            icon: LockKeyhole,
            label: '나만 보는 기록',
            count: records.length - publicCount,
          },
        ].map(({ icon: Icon, label, count }) => (
          <div className="stat-card" key={label}>
            <span>
              <Icon size={17} />
              {label}
            </span>
            <strong>
              {count}
              <small>개</small>
            </strong>
          </div>
        ))}
      </div>
      <section className="portfolio-panel">
        <div className="portfolio-panel-heading">
          <div>
            <h2>나의 포트폴리오</h2>
            {user.bio && <p>{user.bio}</p>}
          </div>
          <div className="portfolio-panel-actions">
            <Link href={`/portfolio/${user.id}`} className="button secondary">
              포트폴리오 보기
              <ArrowUpRight size={16} />
            </Link>
            <CopyLink path={`/portfolio/${user.id}`} />
          </div>
        </div>
      </section>
      </aside>
      <div className="dashboard-main">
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
            {['Next.js 16', 'React 19', 'TypeScript', 'MongoDB · Mongoose', 'Auth.js v5', 'Tailwind CSS 4'].map((tech) => (
              <li key={tech}>{tech}</li>
            ))}
          </ul>
          <ul className="class-project-features">
            <li>bcrypt 비밀번호 해시와 Auth.js 세션 기반 회원가입·로그인</li>
            <li>로그인 시도 횟수 제한(Rate Limit)으로 무차별 대입 방지</li>
            <li>상품 목록·상세 조회와 쿠키 기반 장바구니(가격은 서버에서 재조회)</li>
            <li>주문 생성·주문 내역 조회, 본인 주문만 열람 가능</li>
            <li>로그인 사용자만 작성할 수 있는 공지사항 게시판</li>
            <li>미들웨어와 페이지 양쪽에서 세션을 확인하는 심층 방어</li>
          </ul>
        </div>
      </section>
      {records.length > 0 && (
        <section className="records-section">
          <div className="records-heading">
            <p>학습 날짜가 최근인 순서로 보여요.</p>
          </div>
          <div className="learning-grid timeline-list">
            {records.map((record) => (
              <LearningCard
                key={String(record._id)}
                id={String(record._id)}
                record={record}
                editable
              />
            ))}
          </div>
        </section>
      )}
      </div>
    </div>
  )
}
