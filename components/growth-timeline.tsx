import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { CHRONOLOGICAL } from '@/lib/projects'

// 프로젝트를 시작한 순서대로 놓고, 각 프로젝트에서 처음 써 본 기술을 함께 보여 줍니다.
const STEPS = (() => {
  const seen = new Set<string>()
  return CHRONOLOGICAL.map((project) => {
    const fresh = project.stack.filter((t) => !seen.has(t))
    fresh.forEach((t) => seen.add(t))
    return { project, fresh, total: seen.size }
  })
})()

export function GrowthTimeline() {
  const last = STEPS[STEPS.length - 1]
  return (
    <section className="growth" aria-labelledby="growth-title">
      <div className="home-section-head">
        <h2 id="growth-title">성장 기록</h2>
        <Link href="/about" className="text-link">소개 보기<ArrowRight size={15} /></Link>
      </div>
      <p className="growth-summary">
        {STEPS[0]?.project.period.slice(0, 7)}부터 프로젝트 <strong>{STEPS.length}</strong>개를 만들며
        기술 <strong>{last?.total ?? 0}</strong>가지를 다뤄 봤어요.
      </p>
      <ol className="growth-track">
        {STEPS.map(({ project, fresh, total }) => (
          <li key={project.slug}>
            <span className="growth-month">{project.period.slice(2, 7)}</span>
            <span className="growth-dot" aria-hidden />
            <Link href={`/projects/${project.slug}`} className="growth-card">
              <span className="growth-title">{project.title}</span>
              <span className={`project-kind ${project.kind === '팀' ? 'team' : ''}`}>{project.kind}</span>
              {fresh.length > 0 ? (
                <ul className="growth-new" aria-label="처음 써 본 기술">
                  {fresh.map((t) => <li key={t}>+ {t}</li>)}
                </ul>
              ) : (
                <span className="growth-none">익힌 기술로 완성</span>
              )}
              <span className="growth-total">누적 기술 {total}</span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}
