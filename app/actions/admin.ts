"use server";

import { redirect } from "next/navigation";
import { checkAdminCredentials, endAdminSession, isAdminConfigured, startAdminSession } from "@/lib/admin";
import { allowAuthAttempt } from "@/lib/rate-limit";
import type { ActionState } from "@/lib/validation";

export async function adminLoginAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  if (!isAdminConfigured()) return { message: "관리자 비밀번호 또는 OTP가 서버에 설정되어 있지 않습니다." };
  // 비밀번호를 계속 넣어 보는 것을 막습니다(15분에 10번).
  if (!(await allowAuthAttempt("__admin__", "login"))) return { message: "시도가 너무 많습니다. 15분 후 다시 시도해 주세요." };
  const password = String(formData.get("password") || "");
  const otp = String(formData.get("otp") || "");
  // 어느 쪽이 틀렸는지는 알려 주지 않습니다.
  if (!(await checkAdminCredentials(password, otp))) return { message: "관리자 비밀번호 또는 OTP 번호가 맞지 않습니다." };
  await startAdminSession();
  redirect("/admin");
}

export async function adminLogoutAction() {
  await endAdminSession();
  redirect("/admin");
}
