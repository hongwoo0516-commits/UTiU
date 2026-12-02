import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Code2, Mail, Rocket, ShieldCheck, Users } from 'lucide-react'
import { PROFILE } from '@/lib/profile'
import { PROJECTS } from '@/lib/projects'
import { CLASS_PROJECT_OWNER_ID } from '@/components/class-project'

export const metadata: Metadata = {
  title: '소개',
  description: '어떤 것을 배우고 만들어 왔는지 소개합니다.',
}

// 프로젝트 목록에서 숫자와 기술, 학기별 흐름을 계산합니다.
const TEAM_COUNT = PROJECTS.filter((p) => p.kind === '팀').length
const COURSES = [...new Set(PROJECTS.map((p) => p.course.split(' · ')[0]).filter((c) => c !== '개인 프로젝트'))]
const TECH = (() => {
  const counts = new Map<string, number>()
  for (const p of PROJECTS) for (const t of p.stack) counts.set(t, (counts.get(t) || 0) + 1)
  return [...counts.entries()].sort((a, b) => b[1] - a[1])
})()
// PROJECTS가 최신순이라 학기도 최근 것부터 나옵니다.
const SEMESTERS = [...new Set(PROJECTS.map((p) => p.semester))]
const MAX_TECH = TECH[0]?.[1] || 1
const ICONS = { code: Code2, users: Users, shield: ShieldCheck, rocket: Rocket }

export default function AboutPage() {
  const { name, headline, strengths, school, interests, email, github } = PROFILE
  return (
    <div className="container about-page">
      <section className="about-hero">
        <p className="eyebrow">ABOUT ME</p>
        <h1>안녕하세요, {name}입니다</h1>
        <p className="about-headline">{headline}</p>
        {school && <p className="about-school">{school}</p>}
        <div className="home-hero-actions">
          <a href={github} className="button primary" target="_blank" rel="noreferrer">
            GitHub<ArrowUpRight size={16} />
          </a>
          {email && (
            <a href={`mailto:${email}`} className="button secondary">
              <Mail size={16} />{email}
            </a>
          )}
          <Link href="/projects" className="button secondary">
            프로젝트 보기<ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <dl className="about-facts">
        <div><dt>만든 프로젝트</dt><dd>{PROJECTS.length}<small>개</small></dd></div>
        <div><dt>팀 프로젝트</dt><dd>{TEAM_COUNT}<small>개</small></dd></div>
        <div><dt>수업</dt><dd>{COURSES.length}<small>과목</small></dd></div>
        <div><dt>사용해 본 기술</dt><dd>{TECH.length}<small>가지</small></dd></div>
      </dl>

      <section className="home-section about-intro" aria-label="나를 보여 주는 키워드">
        <ul className="about-strengths">
          {strengths.map((s) => {
            const Icon = ICONS[s.icon]
            const body = (
              <>
                <span className="about-strength-icon"><Icon size={22} aria-hidden /></span>
                <span className="about-strength-label">{s.label}</span>
                <strong>{s.title}</strong>
                <span className="about-strength-detail">{s.detail}</span>
              </>
            )
            return (
              <li key={s.label}>
                {s.project
                  ? <Link href={`/projects/${s.project}`} className="about-strength">{body}</Link>
                  : <div className="about-strength">{body}</div>}
              </li>
            )
          })}
        </ul>
        {interests.length > 0 && (
          <ul className="class-project-stack about-interests">
            {interests.map((item) => <li key={item}>{item}</li>)}
          </ul>
        )}
      </section>

      <section className="home-section" aria-labelledby="journey-title">
        <div className="home-section-head">
          <h2 id="journey-title">걸어온 길</h2>
          <Link href="/projects" className="text-link">전체 프로젝트<ArrowRight size={15} /></Link>
        </div>
        <ol className="about-timeline">
          {SEMESTERS.map((semester) => (
            <li key={semester}>
              <h3>{semester}</h3>
              <ul>
                {PROJECTS.filter((p) => p.semester === semester).map((p) => (
                  <li key={p.slug}>
                    <Link href={`/projects/${p.slug}`} className="about-timeline-item">
                      <span className="about-timeline-period">{p.period}</span>
                      <span className="about-timeline-title">
                        {p.title}
                        <span className={`project-kind ${p.kind === '팀' ? 'team' : ''}`}>{p.kind}</span>
                      </span>
                      <span className="about-timeline-sub">{p.course} · {p.subtitle}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>

      <section className="home-section" aria-labelledby="tech-title">
        <div className="home-section-head"><h2 id="tech-title">다뤄 본 기술</h2><span className="about-tech-note">숫자 = 사용한 프로젝트 수</span></div>
        <ul className="about-tech">
          {TECH.map(([tech, count]) => (
            <li key={tech}>
              <span className="about-tech-name">{tech}</span>
              <span className="about-tech-track" aria-hidden>
                <span className="about-tech-fill" style={{ width: `${(count / MAX_TECH) * 100}%` }} />
              </span>
              <small>{count}</small>
            </li>
          ))}
        </ul>
      </section>

      <section className="home-cta about-cta">
        <div>
          <p className="eyebrow">LEARNING LOG</p>
          <h2>요즘 무엇을 배우는지 궁금하다면</h2>
        </div>
        <Link href={`/portfolio/${CLASS_PROJECT_OWNER_ID}`} className="button primary">
          학습 포트폴리오<ArrowRight size={16} />
        </Link>
      </section>
    </div>
  )
}
