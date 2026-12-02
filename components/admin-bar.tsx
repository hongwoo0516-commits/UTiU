"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Eye, ShieldCheck } from "lucide-react";

// 관리자로 들어와 있을 때 모든 페이지 맨 위에 보이는 띠.
export function AdminBar() {
  const pathname = usePathname();
  const params = useSearchParams();
  const adminScreen = (pathname === "/" && params.get("view") !== "public") || pathname.startsWith("/admin");
  return <div className="admin-bar" role="status">
    <div className="container admin-bar-inner">
      <span className="admin-bar-badge"><ShieldCheck size={14} aria-hidden />관리자 모드</span>
      {adminScreen
        ? <span className="admin-bar-text">관리자에게만 보이는 화면입니다.</span>
        : <span className="admin-bar-text"><Eye size={14} aria-hidden />방문자에게 보이는 화면을 미리 보고 있어요.</span>}
      {!(pathname === "/" && params.get("view") !== "public") && <Link href="/" className="admin-bar-link">관리자 홈으로</Link>}
    </div>
  </div>;
}
