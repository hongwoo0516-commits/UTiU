import "server-only";
import { cookies } from "next/headers";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

// 관리자는 회원 계정과 따로, 서버 환경변수 ADMIN_PASSWORD로만 들어옵니다.
// 관리자가 쓴 글은 이 고정 ID와 이름으로 저장합니다(실제 회원 계정이 아닙니다).
export const ADMIN_ID = "000000000000000000000000";
export const ADMIN_NAME = "관리자";

const COOKIE = "utiu_admin";
const MAX_AGE_SECONDS = 12 * 60 * 60;
const MIN_PASSWORD_LENGTH = 12;

function adminPassword() {
  const password = process.env.ADMIN_PASSWORD || "";
  return password.length >= MIN_PASSWORD_LENGTH ? password : null;
}

// 쿠키 서명 키. 관리자 비밀번호를 바꾸면 기존 관리자 세션도 모두 끊깁니다.
function sign(value: string) {
  const secret = process.env.AUTH_SECRET;
  const password = adminPassword();
  if (!secret || !password) return null;
  const key = createHash("sha256").update(`${secret}:admin:${password}`).digest();
  return createHmac("sha256", key).update(value).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const x = createHash("sha256").update(a).digest();
  const y = createHash("sha256").update(b).digest();
  return timingSafeEqual(x, y);
}

export function isAdminConfigured() {
  return adminPassword() !== null && Boolean(process.env.AUTH_SECRET);
}

export function checkAdminPassword(input: string) {
  const password = adminPassword();
  return password !== null && safeEqual(input, password);
}

export async function startAdminSession() {
  const expires = String(Date.now() + MAX_AGE_SECONDS * 1000);
  const signature = sign(expires);
  if (!signature) throw new Error("Admin is not configured");
  (await cookies()).set(COOKIE, `${expires}.${signature}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function endAdminSession() {
  (await cookies()).delete(COOKIE);
}

/** 지금 요청이 관리자 세션인지 확인합니다. 화면과 서버 동작 모두 이 함수로 판단합니다. */
export async function isAdmin() {
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value) return false;
  const [expires, signature] = value.split(".");
  const expected = expires && sign(expires);
  if (!expected || !signature || !safeEqual(signature, expected)) return false;
  return Number(expires) > Date.now();
}
