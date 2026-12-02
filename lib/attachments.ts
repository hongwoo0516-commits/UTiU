import "server-only";
import { Attachment } from "@/models/Attachment";
import { MAX_FILES, MAX_TOTAL_BYTES, formatBytes, isImageType, resolveType } from "@/lib/attachment-rules";

export type UploadItem = { name: string; type: string; size: number; data: Buffer };
export type AttachmentInfo = { id: string; name: string; type: string; size: number };

// 사진은 파일 앞부분(시그니처)이 실제 형식과 맞는지 확인합니다. 확장자만 바꾼 파일을 막기 위해서입니다.
function matchesImageSignature(type: string, data: Buffer) {
  const hex = data.subarray(0, 12).toString("hex");
  if (type === "image/png") return hex.startsWith("89504e470d0a1a0a");
  if (type === "image/jpeg") return hex.startsWith("ffd8ff");
  if (type === "image/gif") return hex.startsWith("474946383761") || hex.startsWith("474946383961");
  if (type === "image/webp") return hex.startsWith("52494646") && data.subarray(8, 12).toString("ascii") === "WEBP";
  return false;
}

/** 폼에서 새로 올린 파일을 읽고 규칙을 확인합니다. 문제가 있으면 error에 이유를 담습니다. */
export async function readUploads(formData: FormData, existingCount: number): Promise<{ items: UploadItem[]; error?: string }> {
  const files = formData.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (existingCount + files.length > MAX_FILES) return { items: [], error: `파일은 한 글에 ${MAX_FILES}개까지 올릴 수 있습니다.` };
  const total = files.reduce((sum, f) => sum + f.size, 0);
  if (total > MAX_TOTAL_BYTES) return { items: [], error: `한 번에 올릴 수 있는 파일은 모두 합쳐 ${formatBytes(MAX_TOTAL_BYTES)}까지입니다.` };
  const items: UploadItem[] = [];
  for (const file of files) {
    const name = file.name.replace(/[\\/\r\n"]/g, "_").slice(0, 200) || "file";
    const type = resolveType(name, file.type);
    if (!type) return { items: [], error: `${name}: 올릴 수 없는 형식입니다. 사진(PNG·JPG·GIF·WEBP)이나 PDF·문서·ZIP 파일만 가능합니다.` };
    const data = Buffer.from(await file.arrayBuffer());
    if (isImageType(type) && !matchesImageSignature(type, data)) return { items: [], error: `${name}: 사진 파일이 아니거나 손상된 파일입니다.` };
    items.push({ name, type, size: data.length, data });
  }
  return { items };
}

/** 게시글에 붙은 파일 목록(내용 제외) */
export async function getAttachments(postId: string): Promise<AttachmentInfo[]> {
  const rows = await Attachment.find({ postId }).select("name type size").sort({ createdAt: 1, _id: 1 }).lean();
  return rows.map((r) => ({ id: String(r._id), name: r.name, type: r.type, size: r.size }));
}
