import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { auth } from "@/auth";
import { logoutAction } from "@/app/actions/auth";
import { Suspense } from "react";
import { isAdmin } from "@/lib/admin";
import { adminLogoutAction } from "@/app/actions/admin";
import { AdminBar } from "@/components/admin-bar";
import { ThemeToggle } from "@/components/theme-toggle";
import { getTheme } from "@/lib/theme";

export async function Header() {
  const [session, admin, theme] = await Promise.all([auth(), isAdmin(), getTheme()]);
  return <header className="site-header">{admin && <Suspense fallback={null}><AdminBar /></Suspense>}<div className="container header-inner">
    <nav aria-label="페이지 메뉴"><Link href="/" className="nav-link">{admin ? "관리자 홈" : "홈"}</Link>{/* 관리자에게는 방문자용 소개·프로젝트 메뉴를 숨깁니다 */}{!admin && <><Link href="/about" className="nav-link">소개</Link><Link href="/projects" className="nav-link">프로젝트</Link></>}<Link href="/posts" className="nav-link">게시판</Link></nav>
    <nav aria-label="메인 메뉴"><ThemeToggle initial={theme} />{admin ? <><Link href="/admin" className="nav-link admin-link">게시글 관리</Link><form action={adminLogoutAction}><button type="submit" className="nav-link">관리자 나가기</button></form></> : session?.user ? <><Link href="/dashboard" className="nav-link">내 학습 기록</Link><form action={logoutAction}><button type="submit" className="nav-link">로그아웃</button></form></> : <><Link href="/login" className="nav-link">로그인</Link><Link href="/register" className="button primary small">시작하기<ArrowUpRight size={15} /></Link></>}</nav>
  </div></header>;
}
