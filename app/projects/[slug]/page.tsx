import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowUpRight, BookOpen, Globe2 } from 'lucide-react'
import { CHRONOLOGICAL, PROJECTS, getProject } from '@/lib/projects'

type Props = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return PROJECTS.map((project) => ({ slug: project.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const project = getProject(slug)
  return { title: project ? project.title : '프로젝트', description: project?.summary }
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) notFound()
  // 시작한 달 순서로 이전(먼저 한 것)·다음(나중에 한 것)을 정합니다.
  const index = CHRONOLOGICAL.indexOf(project)
  const prev = CHRONOLOGICAL[index - 1]
  const next = CHRONOLOGICAL[index + 1]
  return (
    <div className="container project-detail">
      <Link href="/projects" className="back-link">
        <ArrowLeft size={16} />프로젝트 목록
      </Link>
      <header className="project-detail-head">
        <p className="eyebrow">{project.course}</p>
        <h1>{project.title}</h1>
        <p className="project-detail-sub">{project.subtitle}</p>
        <div className="project-detail-actions">
          <a href={project.repo} target="_blank" rel="noopener noreferrer" className="button secondary">
            <BookOpen size={17} />GitHub 보기<ArrowUpRight size={16} />
          </a>
          {project.site && (
            <a href={project.site} target="_blank" rel="noopener noreferrer" className="button primary">
              <Globe2 size={17} />사이트 보기<ArrowUpRight size={16} />
            </a>
          )}
        </div>
      </header>
      <div className="project-detail-body">
        <dl className="project-facts">
          <div>
            <dt>기간</dt>
            <dd>{project.period}</dd>
          </div>
          <div>
            <dt>형태</dt>
            <dd>
              {project.kind} 프로젝트
              {project.team && <small>{project.team}</small>}
            </dd>
          </div>
          <div>
            <dt>수업</dt>
            <dd>{project.course}</dd>
          </div>
          <div>
            <dt>사용 기술</dt>
            <dd>
              <ul className="class-project-stack">
                {project.stack.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>
        <div className="project-sections">
          <section>
            <h2>프로젝트 소개</h2>
            <p>{project.summary}</p>
          </section>
          <section>
            <h2>주요 기능</h2>
            <ul className="project-points">
              {project.highlights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
          <section>
            <h2>내가 한 일</h2>
            <ul className="project-points">
              {project.work.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        </div>
      </div>
      <nav className="project-pager" aria-label="다른 프로젝트">
        {prev ? (
          <Link href={`/projects/${prev.slug}`}>
            <small>이전 프로젝트</small>
            {prev.title}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link href={`/projects/${next.slug}`} className="next">
            <small>다음 프로젝트</small>
            {next.title}
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </div>
  )
}
