import Link from "next/link";
import { ArrowRight, BookOpen, Eye, FileText, Megaphone, MessageSquare, Paperclip, ShieldCheck, Users } from "lucide-react";
import { getAdminOverview } from "@/lib/admin-stats";
import { formatBytes, MAX_TOTAL_BYTES } from "@/lib/attachment-rules";
import { adminLogoutAction } from "@/app/actions/admin";

const dateFormat = { timeZone: "Asia/Seoul", month: "2-digit", day: "2-digit" } as const;
// MongoDB Atlas 무료 요금제 저장 공간
const STORAGE_LIMIT = 512 * 1024 * 1024;

// 관리자로 들어왔을 때 보이는 홈. 방문자용 소개 대신 사이트 현황과 할 일을 보여 줍니다.
export async function AdminHome() {
  const o = await getAdminOverview();
  const storagePercent = Math.min(100, (o.fileBytes / STORAGE_LIMIT) * 100);
  const stats = [
    { icon: Users, label: "회원", value: o.members, sub: `이번 주 +${o.newMembers}` },
    { icon: MessageSquare, label: "게시글", value: o.posts, sub: `공지 ${o.notices} · 이번 주 +${o.newPosts}` },
    { icon: BookOpen, label: "학습 기록", value: o.learnings, sub: `공개 ${o.publicLearnings}` },
    { icon: Paperclip, label: "첨부 파일", value: o.files, sub: formatBytes(o.fileBytes) },
  ];
  return (
    <div className="container admin-home">
      <section className="admin-home-hero">
        <div>
          <p className="eyebrow"><ShieldCheck size={14} />ADMIN</p>
          <h1>관리자님, 안녕하세요</h1>
          <p className="admin-home-lead">사이트 현황을 한눈에 보고, 공지와 게시글을 관리할 수 있어요.</p>
        </div>
        <div className="home-hero-actions">
          <Link href="/posts/new?kind=notice" className="button primary"><Megaphone size={16} />공지 쓰기</Link>
          <Link href="/admin" className="button secondary"><FileText size={16} />게시글 관리</Link>
          <Link href="/?view=public" className="button secondary"><Eye size={16} />방문자 화면 보기</Link>
        </div>
      </section>

      <ul className="admin-stats">
        {stats.map(({ icon: Icon, label, value, sub }) => (
          <li key={label}>
            <span className="admin-stat-icon"><Icon size={20} aria-hidden /></span>
            <span className="admin-stat-label">{label}</span>
            <strong>{value.toLocaleString()}</strong>
            <small>{sub}</small>
          </li>
        ))}
      </ul>

      <div className="admin-home-grid">
        <section className="admin-panel" aria-labelledby="recent-posts">
          <div className="admin-panel-head">
            <h2 id="recent-posts">최근 게시글</h2>
            <Link href="/admin" className="text-link">관리하기<ArrowRight size={15} /></Link>
          </div>
          {o.recentPosts.length ? <ul className="admin-feed">
            {o.recentPosts.map((p) => <li key={p.id}>
              <span className={p.kind === "notice" ? "post-kind notice" : "post-kind"}>{p.kind === "notice" ? "공지" : "글"}</span>
              <Link href={`/posts/${p.id}`}>{p.title}</Link>
              <small>{p.author} · {p.createdAt.toLocaleDateString("ko-KR", dateFormat)}</small>
            </li>)}
          </ul> : <p className="admin-empty">아직 게시글이 없어요.</p>}
        </section>

        <section className="admin-panel" aria-labelledby="recent-members">
          <div className="admin-panel-head"><h2 id="recent-members">최근 가입한 회원</h2></div>
          {o.recentMembers.length ? <ul className="admin-feed">
            {o.recentMembers.map((m) => <li key={m.id}>
              <span className="admin-avatar" aria-hidden>{m.name.slice(0, 1)}</span>
              <Link href={`/portfolio/${m.id}`}>{m.name}</Link>
              <small>{m.createdAt.toLocaleDateString("ko-KR", dateFormat)} 가입</small>
            </li>)}
          </ul> : <p className="admin-empty">아직 가입한 회원이 없어요.</p>}
        </section>

        <section className="admin-panel" aria-labelledby="storage">
          <div className="admin-panel-head"><h2 id="storage">첨부 파일 저장 공간</h2></div>
          <p className="admin-storage-number"><strong>{formatBytes(o.fileBytes)}</strong> / {formatBytes(STORAGE_LIMIT)}</p>
          <span className="admin-storage-track" aria-hidden><span style={{ width: `${Math.max(storagePercent, o.fileBytes ? 1 : 0)}%` }} /></span>
          <p className="admin-empty">MongoDB 무료 요금제 기준이에요. 글 하나에 최대 {formatBytes(MAX_TOTAL_BYTES)}까지 올릴 수 있어요.</p>
        </section>

        <section className="admin-panel" aria-labelledby="content-edit">
          <div className="admin-panel-head"><h2 id="content-edit">사이트 내용 고치기</h2></div>
          <ul className="admin-tips">
            <li><Link href="/about">소개 페이지</Link><small>lib/profile.ts</small></li>
            <li><Link href="/projects">프로젝트</Link><small>lib/projects.ts</small></li>
            <li><Link href="/?view=public">방문자 홈</Link><small>app/page.tsx</small></li>
          </ul>
          <form action={adminLogoutAction}><button type="submit" className="button secondary admin-logout">관리자 나가기</button></form>
        </section>
      </div>
    </div>
  );
}
