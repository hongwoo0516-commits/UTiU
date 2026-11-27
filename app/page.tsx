import Link from 'next/link'
import { ArrowRight, ArrowUpRight, BookOpen } from 'lucide-react'
import { getHomeData } from '@/lib/data'
import { PROJECTS } from '@/lib/projects'
import { CLASS_PROJECT_OWNER_ID } from '@/components/class-project'
import { LearningCard } from '@/components/learning-card'
import { LearningStats } from '@/components/learning-stats'

// 첫 화면: 로그인하지 않아도 사이트 주인의 소개, 대표 프로젝트, 학습 기록을 보여 줍니다.
export const dynamic = 'force-dynamic'

const FEATURED = PROJECTS.slice(0, 3)

// 프로젝트에서 많이 쓴 기술 순서로 정리합니다.
const TECH = (() => {
  const counts = new Map<string, number>()
  for (const p of PROJECTS) for (const t of p.stack) counts.set(t, (counts.get(t) || 0) + 1)
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([name]) => name)
})()

async function loadHome() {
  try {
    return await getHomeData(CLASS_PROJECT_OWNER_ID)
  } catch (error) {
    // 데이터베이스에 연결하지 못해도 프로젝트 소개는 보여 줍니다.
    console.error('Home data error:', (error as Error).name)
    return { name: undefined, bio: undefined, learnings: [] }
  }
}

export default async function Home() {
  const { name, bio, learnings } = await loadHome()
  const recent = learnings.slice(0, 3)
  return (
    <div className="container home">
      <section className="home-hero">
        <div className="home-hero-text">
          <p className="eyebrow">PORTFOLIO</p>
          <h1>{name || '홍영우'}</h1>
          <p className="home-hero-lead">
            {bio || '오늘 배운 것을 기록하고, 직접 만든 프로젝트로 성장 과정을 보여 드려요.'}
          </p>
          <div className="home-hero-actions">
            <Link href="/projects" className="button primary">
              프로젝트 보기<ArrowRight size={16} />
            </Link>
            <Link href={`/portfolio/${CLASS_PROJECT_OWNER_ID}`} className="button secondary">
              학습 포트폴리오<ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
        <dl className="home-facts">
          <div><dt>프로젝트</dt><dd>{PROJECTS.length}<small>개</small></dd></div>
          <div><dt>공개한 학습 기록</dt><dd>{learnings.length}<small>개</small></dd></div>
          <div className="home-facts-tech">
            <dt>다뤄 본 기술</dt>
            <dd>
              <ul className="class-project-stack">
                {TECH.map((t) => <li key={t}>{t}</li>)}
              </ul>
            </dd>
          </div>
        </dl>
      </section>

      <section className="home-section" aria-labelledby="featured-title">
        <div className="home-section-head">
          <h2 id="featured-title">대표 프로젝트</h2>
          <Link href="/projects" className="text-link">전체 프로젝트<ArrowRight size={15} /></Link>
        </div>
        <ul className="featured-list">
          {FEATURED.map((p) => (
            <li key={p.slug}>
              <Link href={`/projects/${p.slug}`} className="featured-card">
                <span className="featured-meta">
                  {p.semester} · {p.kind}
                </span>
                <span className="featured-title">{p.title}</span>
                <span className="featured-sub">{p.subtitle}</span>
                <span className="featured-stack">{p.stack.slice(0, 3).join(' · ')}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="home-section">
        <LearningStats records={learnings} note="포트폴리오에 공개한 기록만 셌어요." />
      </div>

      <section className="home-section" aria-labelledby="recent-title">
        <div className="home-section-head">
          <h2 id="recent-title">최근 배운 것</h2>
          {learnings.length > 0 && (
            <Link href={`/portfolio/${CLASS_PROJECT_OWNER_ID}`} className="text-link">
              전체 기록<ArrowRight size={15} />
            </Link>
          )}
        </div>
        {recent.length ? (
          <div className="learning-grid home-recent">
            {recent.map((r) => (
              <LearningCard record={r} id={String(r._id)} key={String(r._id)} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <BookOpen size={30} />
            <h3>아직 공개된 학습 기록이 없습니다</h3>
          </div>
        )}
      </section>
    </div>
  )
}
