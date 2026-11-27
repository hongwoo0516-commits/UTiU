import { categories } from '@/lib/validation'

// 학습 기록을 날짜 달력(잔디)과 분야별 막대로 보여 줍니다.
// 서버에서 그리는 정적 화면이라 자바스크립트 없이 동작합니다.

type StatRecord = { learnedAt: string; category: string }

const WEEKS = 26 // 약 6개월
const DAY_MS = 24 * 60 * 60 * 1000
const DAY_NAMES = ['일', '월', '화', '수', '목', '금', '토']

function todayInSeoul() {
  // en-CA 형식은 YYYY-MM-DD 입니다.
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul' }).format(new Date())
}
function toDate(key: string) {
  return new Date(`${key}T00:00:00Z`)
}
function toKey(date: Date) {
  return date.toISOString().slice(0, 10)
}

function longestStreak(keys: string[]) {
  const sorted = [...new Set(keys)].sort()
  let best = 0
  let run = 0
  let prev: number | null = null
  for (const key of sorted) {
    const t = toDate(key).getTime()
    run = prev !== null && t - prev === DAY_MS ? run + 1 : 1
    best = Math.max(best, run)
    prev = t
  }
  return best
}

export function LearningStats({
  records,
  title = '학습 기록 한눈에 보기',
  note,
}: {
  records: StatRecord[]
  title?: string
  note?: string
}) {
  const today = toDate(todayInSeoul())
  // 마지막 열은 오늘이 들어 있는 주(일요일 시작)입니다.
  const start = new Date(today.getTime() - (today.getUTCDay() + (WEEKS - 1) * 7) * DAY_MS)
  const startKey = toKey(start)
  const todayKey = toKey(today)

  const perDay = new Map<string, number>()
  for (const r of records) {
    if (r.learnedAt >= startKey && r.learnedAt <= todayKey) {
      perDay.set(r.learnedAt, (perDay.get(r.learnedAt) || 0) + 1)
    }
  }
  const recentCount = [...perDay.values()].reduce((a, b) => a + b, 0)

  const weeks = Array.from({ length: WEEKS }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const date = new Date(start.getTime() + (w * 7 + d) * DAY_MS)
      const key = toKey(date)
      return { key, count: perDay.get(key) || 0, future: key > todayKey }
    }),
  )
  // 각 달이 처음 시작되는 주에 달 이름을 붙입니다.
  // 첫 열에는 다음 달 이름과 겹치지 않을 때만 달 이름을 붙입니다.
  const monthStarts = weeks.map((week) => week.find((day) => day.key.endsWith('-01')))
  const firstStart = monthStarts.findIndex(Boolean)
  const monthLabels = weeks.map((week, w) => {
    const first = monthStarts[w] || (w === 0 && (firstStart === -1 || firstStart >= 3) ? week[0] : undefined)
    return first ? `${toDate(first.key).getUTCMonth() + 1}월` : ''
  })

  const byCategory = categories.map((name) => ({
    name,
    count: records.filter((r) => r.category === name).length,
  }))
  const maxCategory = Math.max(1, ...byCategory.map((c) => c.count))

  return (
    <section className="learning-stats" aria-labelledby="learning-stats-title">
      <div className="learning-stats-head">
        <h2 id="learning-stats-title">{title}</h2>
        {note && <p>{note}</p>}
      </div>
      <dl className="learning-stats-summary">
        <div><dt>최근 6개월 기록</dt><dd>{recentCount}<small>개</small></dd></div>
        <div><dt>기록한 날</dt><dd>{perDay.size}<small>일</small></dd></div>
        <div><dt>가장 오래 이어서 기록</dt><dd>{longestStreak(records.map((r) => r.learnedAt))}<small>일</small></dd></div>
      </dl>
      <div className="learning-stats-body">
        <figure className="heatmap" aria-label={`최근 6개월 동안 ${perDay.size}일, 기록 ${recentCount}개`}>
          <div className="heatmap-grid">
            <div className="heatmap-days" aria-hidden>
              {DAY_NAMES.map((d, i) => <span key={d}>{i % 2 === 1 ? d : ''}</span>)}
            </div>
            {weeks.map((week, w) => (
              <div className="heatmap-week" key={week[0].key}>
                <span className="heatmap-month" aria-hidden>{monthLabels[w]}</span>
                {week.map((day) => (
                  <span
                    key={day.key}
                    className={`heat-cell level-${Math.min(day.count, 3)}${day.future ? ' future' : ''}`}
                    title={day.future ? undefined : `${day.key.replaceAll('-', '.')} · 기록 ${day.count}개`}
                  />
                ))}
              </div>
            ))}
          </div>
          <figcaption className="heatmap-legend">
            적음
            {[0, 1, 2, 3].map((level) => <span key={level} className={`heat-cell level-${level}`} aria-hidden />)}
            많음
          </figcaption>
        </figure>
        <div className="category-bars">
          <h3>분야별 기록</h3>
          <ul>
            {byCategory.map((c, i) => (
              <li key={c.name}>
                <span className="category-name">{c.name}</span>
                <span className="category-track">
                  <span className={`category-fill fill-${i}`} style={{ width: `${(c.count / maxCategory) * 100}%` }} />
                </span>
                <span className="category-count">{c.count}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
