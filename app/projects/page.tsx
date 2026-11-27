import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { PROJECTS } from '@/lib/projects'

export const metadata: Metadata = {
  title: '프로젝트',
  description: '직접 만들고 참여한 프로젝트와 그 안에서 한 일을 정리했습니다.',
}

export default function ProjectsPage() {
  const semesters = [...new Set(PROJECTS.map((project) => project.semester))]
  return (
    <div className="container projects-page">
      <div className="projects-heading">
        <p className="eyebrow">PROJECTS</p>
        <h1>참여한 프로젝트</h1>
        <p>GitHub에 올린 작업을 정리했어요. 프로젝트를 누르면 무엇을 만들고 어떤 일을 했는지 볼 수 있어요.</p>
      </div>
      {semesters.map((semester, i) => (
        <section className="project-group" key={semester} aria-labelledby={`semester-${i}`}>
          <h2 id={`semester-${i}`}>{semester}</h2>
          <ul className="project-list">
            {PROJECTS.filter((project) => project.semester === semester).map((project) => (
              <li key={project.slug}>
                <Link href={`/projects/${project.slug}`} className="project-row">
                  <span className="project-row-period">{project.period}</span>
                  <span className="project-row-main">
                    <span className="project-row-title">
                      {project.title}
                      <span className={`project-kind ${project.kind === '팀' ? 'team' : ''}`}>{project.kind}</span>
                    </span>
                    <span className="project-row-sub">
                      {project.course} · {project.subtitle}
                    </span>
                  </span>
                  <ArrowRight size={18} className="project-row-arrow" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
