"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireWriter, isRecordId } from "@/lib/data";
import { isAdmin } from "@/lib/admin";
import { postSchema, validationState, type ActionState } from "@/lib/validation";
import { Post } from "@/models/Post";
import { Attachment } from "@/models/Attachment";
import { readUploads } from "@/lib/attachments";
import { connectDB } from "@/lib/mongodb";

export async function savePostAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireWriter();
  const parsed = postSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return validationState(parsed.error);
  const id = String(formData.get("id") || "");
  if (id && !isRecordId(id)) return { message: "글을 찾을 수 없습니다." };
  if (parsed.data.kind === "notice" && !user.isAdmin) return { message: "공지는 관리자만 쓸 수 있습니다." };
  // 수정할 때 지우기로 고른 기존 첨부 파일
  const removeIds = formData.getAll("removeFiles").map(String).filter(isRecordId);
  let savedId = id;
  try {
    const kept = id ? await Attachment.countDocuments({ postId: id, userId: user.id, _id: { $nin: removeIds } }) : 0;
    const uploads = await readUploads(formData, kept);
    if (uploads.error) return { message: uploads.error };
    if (id) {
      // 관리자가 아니면 자기 일반 글만 고칠 수 있습니다(공지는 관리자만).
      const result = await Post.updateOne({ _id: id, userId: user.id, ...(user.isAdmin ? {} : { kind: "post" }) }, { $set: parsed.data }, { runValidators: true });
      if (!result.matchedCount) return { message: "글을 찾을 수 없습니다." };
      if (removeIds.length) await Attachment.deleteMany({ postId: id, userId: user.id, _id: { $in: removeIds } });
    } else {
      const post = await Post.create({ ...parsed.data, userId: user.id, author: user.name });
      savedId = String(post._id);
    }
    if (uploads.items.length) await Attachment.insertMany(uploads.items.map((item) => ({ ...item, postId: savedId, userId: user.id })));
  } catch { return { message: "글을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요." }; }
  revalidatePath("/posts");
  revalidatePath(`/posts/${savedId}`);
  redirect(`/posts/${savedId}`);
}

export async function deletePostAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  if (!(await isAdmin())) return { message: "글 삭제는 관리자만 할 수 있습니다." };
  await connectDB();
  const id = String(formData.get("id") || "");
  if (!isRecordId(id)) return { message: "글을 찾을 수 없습니다." };
  try {
    const result = await Post.deleteOne({ _id: id });
    if (!result.deletedCount) return { message: "글을 찾을 수 없습니다." };
    await Attachment.deleteMany({ postId: id });
  } catch { return { message: "글을 삭제하지 못했습니다. 다시 시도해 주세요." }; }
  revalidatePath("/posts");
  revalidatePath(`/posts/${id}`);
  redirect(formData.get("returnTo") === "/admin" ? "/admin" : "/posts");
}
