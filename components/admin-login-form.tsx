"use client";

import { useActionState } from "react";
import { KeyRound, LoaderCircle } from "lucide-react";
import { adminLoginAction } from "@/app/actions/admin";
import { FormFeedback } from "@/components/form-feedback";
import type { ActionState } from "@/lib/validation";

export function AdminLoginForm() {
  const [state, action, pending] = useActionState(adminLoginAction, {} as ActionState);
  return <form action={action} className="form-stack">
    <div className="field">
      <label htmlFor="admin-password">관리자 비밀번호</label>
      <input id="admin-password" name="password" type="password" autoComplete="current-password" required disabled={pending} />
    </div>
    <FormFeedback state={state} />
    <button type="submit" className="button primary" disabled={pending}>
      {pending ? <LoaderCircle size={17} className="spin" /> : <KeyRound size={17} />}
      {pending ? "확인 중..." : "관리자로 들어가기"}
    </button>
  </form>;
}
