import type { Metadata } from "next";
import Link from "next/link";
import { LogOut, Megaphone, ShieldCheck } from "lucide-react";
import { isAdmin } from "@/lib/admin";
import { getPosts } from "@/lib/posts";
import { adminLogoutAction } from "@/app/actions/admin";
import { AdminLoginForm } from "@/components/admin-login-form";
import { DeletePost } from "@/components/delete-post";

export const metadata: Metadata = { title: "관리자", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  if (!(await isAdmin())) {
    return <div className="container admin-page admin-login">
      <section className="auth-card">
        <p className="eyebrow">ADMIN</p>
        <h1>관리자</h1>
        <p className="admin-lead">관리자 비밀번호와 휴대폰 인증 앱의 OTP 번호로 들어갑니다. 회원 계정 로그인과는 따로예요.</p>
        <AdminLoginForm />
      </section>
    </div>;
  }

  const params = await searchParams;
  const page = /^\d{1,6}$/.test(params.page || "") ? Math.max(1, Number(params.page)) : 1;
  const result = await getPosts("all", page);
  return <div className="container admin-page">
    <div className="page-heading admin-heading">
      <div>
        <p className="eyebrow"><ShieldCheck size={14} />ADMIN</p>
        <h1>관리자 화면</h1>
        <p>공지를 쓰고, 게시판의 글을 지울 수 있어요. 12시간 뒤에는 자동으로 나가집니다.</p>
      </div>
      <div className="board-write-actions">
        <Link href="/posts/new?kind=notice" className="button primary"><Megaphone size={16} />공지 쓰기</Link>
        <form action={adminLogoutAction}><button type="submit" className="button secondary"><LogOut size={16} />관리자 나가기</button></form>
      </div>
    </div>

    <h2 className="admin-section-title">게시글 관리 <span>총 {result.count}개</span></h2>
    {result.posts.length ? <ul className="admin-post-list">
      {result.posts.map((post) => <li key={String(post._id)}>
        <span className={post.kind === "notice" ? "post-kind notice" : "post-kind"}>{post.kind === "notice" ? "공지" : "글"}</span>
        <Link href={`/posts/${post._id}`} className="admin-post-title">{post.title}</Link>
        <span className="post-author">{post.author}</span>
        <time dateTime={post.createdAt.toISOString()}>{post.createdAt.toLocaleDateString("ko-KR", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" })}</time>
        <DeletePost id={String(post._id)} returnTo="/admin" />
      </li>)}
    </ul> : <div className="empty-state"><h3>아직 등록된 글이 없습니다</h3></div>}
    {result.pages > 1 && <nav className="pagination" aria-label="게시글 페이지">
      {result.currentPage > 1 && <Link href={`/admin?page=${result.currentPage - 1}`} className="button secondary">이전</Link>}
      <span>{result.currentPage} / {result.pages}</span>
      {result.currentPage < result.pages && <Link href={`/admin?page=${result.currentPage + 1}`} className="button secondary">다음</Link>}
    </nav>}
  </div>;
}
