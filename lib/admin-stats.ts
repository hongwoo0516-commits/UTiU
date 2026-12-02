import "server-only";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Post } from "@/models/Post";
import { Learning } from "@/models/Learning";
import { Attachment } from "@/models/Attachment";

// 관리자 홈에 보여 줄 사이트 현황. 회원 이메일 같은 개인정보는 가져오지 않습니다.
export async function getAdminOverview() {
  await connectDB();
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const [members, newMembers, posts, notices, newPosts, learnings, publicLearnings, files, recentMembers, recentPosts] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ createdAt: { $gte: weekAgo } }),
    Post.countDocuments(),
    Post.countDocuments({ kind: "notice" }),
    Post.countDocuments({ createdAt: { $gte: weekAgo } }),
    Learning.countDocuments(),
    Learning.countDocuments({ isPublic: true }),
    Attachment.aggregate<{ count: number; bytes: number }>([{ $group: { _id: null, count: { $sum: 1 }, bytes: { $sum: "$size" } } }]),
    User.find().select("name createdAt").sort({ createdAt: -1 }).limit(5).lean(),
    Post.find().select("title author kind createdAt").sort({ createdAt: -1 }).limit(5).lean(),
  ]);
  return {
    members, newMembers, posts, notices, newPosts, learnings, publicLearnings,
    files: files[0]?.count ?? 0,
    fileBytes: files[0]?.bytes ?? 0,
    recentMembers: recentMembers.map((m) => ({ id: String(m._id), name: m.name, createdAt: m.createdAt })),
    recentPosts: recentPosts.map((p) => ({ id: String(p._id), title: p.title, author: p.author, kind: p.kind, createdAt: p.createdAt })),
  };
}
