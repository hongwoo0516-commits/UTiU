/* eslint-disable @next/next/no-img-element -- 첨부 사진은 /files 경로에서 바로 내려줍니다 */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Download, FileText, Pencil } from "lucide-react";
import { getViewer } from "@/lib/data";
import { getPost } from "@/lib/posts";
import { DeletePost } from "@/components/delete-post";
import { getAttachments } from "@/lib/attachments";
import { formatBytes, isImageType } from "@/lib/attachment-rules";

export const metadata: Metadata = { title: "게시글" };
export const dynamic = "force-dynamic";
export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await getPost(id);
  if (!post) notFound();
  const files = await getAttachments(id);
  const images = files.filter((f) => isImageType(f.type));
  const others = files.filter((f) => !isImageType(f.type));
  const attachments = files.length > 0 && <div className="post-attachments">
    {images.length > 0 && <div className="post-images">{images.map((f) => <a key={f.id} href={`/files/${f.id}`} target="_blank" rel="noreferrer"><img src={`/files/${f.id}`} alt={f.name} loading="lazy" /></a>)}</div>}
    {others.length > 0 && <ul className="post-files">{others.map((f) => <li key={f.id}><a href={`/files/${f.id}`} download={f.name}><FileText size={18} aria-hidden /><span>{f.name}<small>{formatBytes(f.size)}</small></span><Download size={16} aria-hidden /></a></li>)}</ul>}
  </div>;
  const viewer = await getViewer();
  // 수정은 글쓴이(공지는 관리자인 글쓴이)만, 삭제는 관리자만 할 수 있습니다.
  const canEdit = viewer?.id === String(post.userId) && (post.kind === "post" || viewer.isAdmin);
  const canDelete = Boolean(viewer?.isAdmin);
  return <div className="container post-detail"><Link href="/posts" className="back-link"><ArrowLeft size={16} />게시판으로</Link><article className="post-article"><div className="post-article-heading"><span className={post.kind === "notice" ? "post-kind notice" : "post-kind"}>{post.kind === "notice" ? "공지" : "일반 글"}</span><h1>{post.title}</h1><div className="post-meta"><span>{post.author}</span><time dateTime={post.createdAt.toISOString()}>{post.createdAt.toLocaleString("ko-KR", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })}</time></div></div><p className="post-content">{post.content}</p>{attachments}</article><div className="post-detail-actions"><Link href="/posts" className="button secondary">목록으로</Link>{(canEdit || canDelete) && <div className="board-write-actions">{canEdit && <Link href={`/posts/${id}/edit`} className="button secondary"><Pencil size={15} />수정</Link>}{canDelete && <DeletePost id={id} />}</div>}</div></div>;
}
