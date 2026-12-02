import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Learning } from "@/models/Learning";
import { ADMIN_ID, ADMIN_NAME, isAdmin } from "@/lib/admin";

export function isRecordId(value: string) { return /^[a-f\d]{24}$/i.test(value); }

export async function requireUser() {
  const session = await auth();
  if (!session?.user?.id || !isRecordId(session.user.id)) redirect("/login");
  await connectDB();
  const user = await User.findById(session.user.id).select("name email bio createdAt").lean();
  if (!user) redirect("/login");
  return { id: String(user._id), name: user.name, email: user.email, bio: user.bio, createdAt: user.createdAt };
}

/** 게시판에 글을 쓰는 사람. 관리자 세션이 있으면 관리자로, 없으면 로그인한 회원으로 봅니다. */
export async function requireWriter() {
  if (await isAdmin()) {
    await connectDB();
    return { id: ADMIN_ID, name: ADMIN_NAME, isAdmin: true };
  }
  const user = await requireUser();
  return { id: user.id, name: user.name, isAdmin: false };
}

/** 로그인하지 않아도 되는 화면에서 지금 보는 사람을 확인합니다. */
export async function getViewer() {
  if (await isAdmin()) return { id: ADMIN_ID, isAdmin: true };
  const session = await auth();
  if (!session?.user?.id || !isRecordId(session.user.id)) return null;
  return { id: session.user.id, isAdmin: false };
}

export async function getOwnLearnings(userId: string) {
  await connectDB();
  return Learning.find({ userId }).sort({ learnedAt: -1, createdAt: -1 }).lean();
}

export async function getPublicPortfolio(userId: string) {
  if (!isRecordId(userId)) return null;
  await connectDB();
  const user = await User.findById(userId).select("name bio").lean();
  if (!user) return null;
  const learnings = await Learning.find({ userId, isPublic: true })
    .select("title category description learnedAt")
    .sort({ learnedAt: -1, createdAt: -1 }).lean();
  return { user, learnings };
}

// 홈 화면: 사이트 주인의 이름·소개와 공개한 학습 기록만 가져옵니다.
export async function getHomeData(ownerId: string) {
  await connectDB();
  const user = await User.findById(ownerId).select("name bio").lean();
  const learnings = await Learning.find({ userId: ownerId, isPublic: true })
    .select("title category description learnedAt")
    .sort({ learnedAt: -1, createdAt: -1 }).lean();
  return { name: user?.name, bio: user?.bio, learnings };
}
