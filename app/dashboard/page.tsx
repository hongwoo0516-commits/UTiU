import type { Metadata } from 'next'
import Link from 'next/link'
import { Plus, ArrowUpRight, BookOpen, Globe2, LockKeyhole } from 'lucide-react'
import { getOwnLearnings, requireUser } from '@/lib/data'
import { LearningCard } from '@/components/learning-card'
import { CopyLink } from '@/components/copy-link'
import { ClassProject, isClassProjectOwner } from '@/components/class-project'
import { LearningStats } from '@/components/learning-stats'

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
      {isClassProjectOwner(user.id) && <ClassProject />}
      {records.length > 0 && (
        <LearningStats records={records} note="비공개 기록도 함께 셌어요. 나만 볼 수 있어요." />
      )}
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
