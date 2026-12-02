import { Schema, model, models, type Model, type Types } from "mongoose";

// 게시글 첨부 파일. 글 목록을 불러올 때 파일 내용까지 읽지 않도록 게시글과 따로 저장합니다.
export interface AttachmentRecord {
  postId: Types.ObjectId;
  userId: Types.ObjectId;
  name: string;
  type: string;
  size: number;
  data: Buffer;
  createdAt: Date;
}

const attachmentSchema = new Schema<AttachmentRecord>({
  postId: { type: Schema.Types.ObjectId, ref: "Post", required: true },
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  name: { type: String, required: true, maxlength: 200 },
  type: { type: String, required: true, maxlength: 120 },
  size: { type: Number, required: true },
  data: { type: Buffer, required: true },
}, { timestamps: { createdAt: true, updatedAt: false } });
attachmentSchema.index({ postId: 1, createdAt: 1 });

export const Attachment = (models.Attachment as Model<AttachmentRecord> | undefined) || model<AttachmentRecord>("Attachment", attachmentSchema);
