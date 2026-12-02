"use client";

import { useActionState, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, FileText, ImagePlus, LoaderCircle, Paperclip, RotateCcw, X } from "lucide-react";
import { savePostAction } from "@/app/actions/posts";
import { FieldError, FormFeedback } from "@/components/form-feedback";
import type { ActionState, PostInput } from "@/lib/validation";
import { ACCEPT, MAX_FILES, MAX_TOTAL_BYTES, formatBytes, isImageType, resolveType } from "@/lib/attachment-rules";

type ExistingFile = { id: string; name: string; type: string; size: number };
type Picked = { file: File; url?: string };

export function PostForm({ id, author, isAdmin = false, initial, files = [] }: { id?: string; author: string; isAdmin?: boolean; initial?: PostInput; files?: ExistingFile[] }) {
  const [state, action, pending] = useActionState(savePostAction, {} as ActionState);
  const [values, setValues] = useState<PostInput>(initial || { title: "", content: "", kind: "post" });
  const [picked, setPicked] = useState<Picked[]>([]);
  const [removed, setRemoved] = useState<string[]>([]);
  const [fileError, setFileError] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 내용 칸은 작게 시작하고, 글이 넘치면 그만큼 늘어납니다.
  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [values.content]);

  // 화면을 떠날 때 사진 미리보기 주소를 정리합니다.
  const pickedRef = useRef(picked);
  useEffect(() => { pickedRef.current = picked; }, [picked]);
  useEffect(() => () => pickedRef.current.forEach((p) => p.url && URL.revokeObjectURL(p.url)), []);

  // 고른 파일을 실제 <input type="file">에 넣어 폼과 함께 보냅니다.
  const syncInput = (list: Picked[]) => {
    if (!fileInputRef.current) return;
    const dt = new DataTransfer();
    list.forEach((p) => dt.items.add(p.file));
    fileInputRef.current.files = dt.files;
  };

  // 저장에 실패하면 React가 폼 입력을 비우므로, 고른 파일을 다시 채워 넣습니다.
  useEffect(() => { syncInput(pickedRef.current); }, [state]);

  const keptCount = files.filter((f) => !removed.includes(f.id)).length;
  const addFiles = (incoming: FileList | null) => {
    if (!incoming?.length) return;
    setFileError("");
    const next = [...picked];
    for (const file of Array.from(incoming)) {
      const type = resolveType(file.name, file.type);
      if (!type) { setFileError(`${file.name}: 올릴 수 없는 형식이에요.`); continue; }
      if (keptCount + next.length >= MAX_FILES) { setFileError(`파일은 한 글에 ${MAX_FILES}개까지 올릴 수 있어요.`); break; }
      if (next.reduce((s, p) => s + p.file.size, 0) + file.size > MAX_TOTAL_BYTES) { setFileError(`모두 합쳐 ${formatBytes(MAX_TOTAL_BYTES)}까지 올릴 수 있어요.`); continue; }
      next.push({ file, url: isImageType(type) ? URL.createObjectURL(file) : undefined });
    }
    setPicked(next);
    syncInput(next);
  };
  const removePicked = (index: number) => {
    const url = picked[index]?.url;
    if (url) URL.revokeObjectURL(url);
    const next = picked.filter((_, i) => i !== index);
    setPicked(next);
    syncInput(next);
    setFileError("");
  };

  const totalNew = picked.reduce((s, p) => s + p.file.size, 0);
  const fieldProps = (name: keyof PostInput) => ({ id: name, name, disabled: pending, "aria-invalid": Boolean(state.errors?.[name]), "aria-describedby": state.errors?.[name] ? `${name}-error` : undefined });

  return <form action={action} className="form-stack">
    {id && <input type="hidden" name="id" value={id} />}
    {removed.map((fid) => <input key={fid} type="hidden" name="removeFiles" value={fid} />)}
    <div className="form-row">{isAdmin ? <div className="field"><label htmlFor="kind">글 종류</label><select {...fieldProps("kind")} value={values.kind} onChange={(e) => setValues({ ...values, kind: e.target.value as PostInput["kind"] })}><option value="post">일반 글</option><option value="notice">공지</option></select><FieldError state={state} name="kind" /></div> : <input type="hidden" name="kind" value="post" />}<div className="field"><label htmlFor="author">작성자</label><input id="author" value={author} readOnly /></div></div>
    <div className="field"><label htmlFor="title">제목</label><input {...fieldProps("title")} required minLength={2} maxLength={100} placeholder="제목을 입력해 주세요" value={values.title} onChange={(e) => setValues({ ...values, title: e.target.value })} /><FieldError state={state} name="title" /></div>
    <div className="field"><label htmlFor="content">내용</label><textarea ref={textareaRef} {...fieldProps("content")} rows={4} className="auto-grow" required maxLength={10000} placeholder="내용을 자유롭게 작성해 주세요" value={values.content} onChange={(e) => setValues({ ...values, content: e.target.value })} /><FieldError state={state} name="content" /><p className="field-hint">{values.content.length.toLocaleString()} / 10,000자</p></div>

    <div className="field">
      <span className="field-label">사진 · 파일 첨부</span>
      <label className={`file-drop${pending ? " disabled" : ""}`} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); if (!pending) addFiles(e.dataTransfer.files); }}>
        <ImagePlus size={22} aria-hidden />
        <span><strong>눌러서 고르거나</strong> 여기로 끌어다 놓으세요</span>
        <small>사진(PNG·JPG·GIF·WEBP), PDF, 문서, ZIP · 최대 {MAX_FILES}개, 모두 합쳐 {formatBytes(MAX_TOTAL_BYTES)}</small>
        {/* 실제로 전송되는 입력. 고르는 즉시 목록으로 옮기고 다시 채워 넣습니다. */}
        <input type="file" multiple accept={ACCEPT} disabled={pending} className="visually-hidden" onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
      </label>
      <input ref={fileInputRef} type="file" name="files" multiple hidden tabIndex={-1} aria-hidden />
      {fileError && <p className="field-error" role="alert">{fileError}</p>}

      {(files.length > 0 || picked.length > 0) && <ul className="attach-list">
        {files.map((f) => {
          const gone = removed.includes(f.id);
          return <li key={f.id} className={gone ? "removed" : undefined}>
            {/* eslint-disable-next-line @next/next/no-img-element -- 작은 미리보기라 최적화가 필요 없습니다 */}
            {isImageType(f.type) ? <img src={`/files/${f.id}`} alt="" className="attach-thumb" /> : <span className="attach-icon"><FileText size={18} /></span>}
            <span className="attach-name">{f.name}<small>{gone ? "저장하면 삭제돼요" : formatBytes(f.size)}</small></span>
            <button type="button" className="attach-remove" disabled={pending} aria-label={gone ? `${f.name} 되살리기` : `${f.name} 삭제`} onClick={() => setRemoved(gone ? removed.filter((x) => x !== f.id) : [...removed, f.id])}>{gone ? <RotateCcw size={15} /> : <X size={15} />}</button>
          </li>;
        })}
        {picked.map((p, i) => <li key={`${p.file.name}-${i}`} className="new">
          {/* eslint-disable-next-line @next/next/no-img-element -- 브라우저 안의 미리보기(blob:) 주소 */}
          {p.url ? <img src={p.url} alt="" className="attach-thumb" /> : <span className="attach-icon"><Paperclip size={18} /></span>}
          <span className="attach-name">{p.file.name}<small>새 파일 · {formatBytes(p.file.size)}</small></span>
          <button type="button" className="attach-remove" disabled={pending} aria-label={`${p.file.name} 빼기`} onClick={() => removePicked(i)}><X size={15} /></button>
        </li>)}
      </ul>}
      {picked.length > 0 && <p className="field-hint">새로 올릴 파일 {picked.length}개 · {formatBytes(totalNew)} / {formatBytes(MAX_TOTAL_BYTES)}</p>}
    </div>

    <p className="field-hint">등록한 글과 공지, 첨부 파일은 게시판에 공개됩니다.</p>
    <FormFeedback state={state} />
    <div className="form-actions"><Link href={id ? `/posts/${id}` : "/posts"} className="button secondary">취소</Link><button type="submit" className="button primary" disabled={pending}>{pending ? <LoaderCircle size={17} className="spin" /> : <Check size={17} />}{pending ? "저장 중..." : id ? "수정 완료" : "등록하기"}</button></div>
  </form>;
}
