import { connectDB } from "@/lib/mongodb";
import { isRecordId } from "@/lib/data";
import { isImageType } from "@/lib/attachment-rules";
import { Attachment } from "@/models/Attachment";

// 게시글 첨부 파일을 내려줍니다. 게시글이 공개라서 파일도 로그인 없이 볼 수 있습니다.
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isRecordId(id)) return new Response("Not found", { status: 404 });
  await connectDB();
  const file = await Attachment.findById(id).lean();
  if (!file) return new Response("Not found", { status: 404 });

  // 사진만 화면에 바로 보여 주고, 나머지는 항상 내려받기로 처리합니다.
  const inline = isImageType(file.type);
  const encoded = encodeURIComponent(file.name);
  // lean()은 Buffer 대신 BSON Binary를 돌려줄 수 있어 둘 다 처리합니다.
  const raw = file.data as unknown;
  const body = Buffer.isBuffer(raw) ? raw : Buffer.from((raw as { buffer: Uint8Array }).buffer);
  return new Response(new Uint8Array(body), {
    headers: {
      "Content-Type": file.type,
      "Content-Length": String(body.length),
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename*=UTF-8''${encoded}`,
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",
      // 삭제한 파일이 오래 남지 않도록 브라우저에만 하루 보관합니다.
      "Cache-Control": "private, max-age=86400",
    },
  });
}
