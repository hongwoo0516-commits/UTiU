import "server-only";
import { cookies } from "next/headers";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { connectDB } from "@/lib/mongodb";
import { base32Decode, TOTP_PERIOD_SECONDS, verifyTotp } from "@/lib/totp";
import { AuthAttempt } from "@/models/AuthAttempt";

// 관리자는 회원 계정과 따로, 서버 환경변수 ADMIN_PASSWORD와 휴대폰 OTP(ADMIN_TOTP_SECRET)로만 들어옵니다.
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

// OTP 비밀 키(base32). 최소 128비트(26자) 이상이어야 씁니다.
function totpSecret() {
  const raw = process.env.ADMIN_TOTP_SECRET || "";
  try {
    const secret = base32Decode(raw);
    return secret.length >= 16 ? secret : null;
  } catch {
    return null;
  }
}

// 쿠키 서명 키. 관리자 비밀번호나 OTP 키를 바꾸면 기존 관리자 세션도 모두 끊깁니다.
function sign(value: string) {
  const secret = process.env.AUTH_SECRET;
  const password = adminPassword();
  const otp = process.env.ADMIN_TOTP_SECRET;
  if (!secret || !password || !totpSecret()) return null;
  const key = createHash("sha256").update(`${secret}:admin:${password}:${otp}`).digest();
  return createHmac("sha256", key).update(value).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const x = createHash("sha256").update(a).digest();
  const y = createHash("sha256").update(b).digest();
  return timingSafeEqual(x, y);
}

export function isAdminConfigured() {
  return adminPassword() !== null && totpSecret() !== null && Boolean(process.env.AUTH_SECRET);
}

/** 비밀번호와 OTP가 둘 다 맞아야 true. 한 번 쓴 OTP 번호는 다시 쓸 수 없습니다. */
export async function checkAdminCredentials(passwordInput: string, otpInput: string) {
  const password = adminPassword();
  const secret = totpSecret();
  if (password === null || secret === null) return false;
  const passwordOk = safeEqual(passwordInput, password);
  const step = verifyTotp(secret, otpInput.replace(/\s/g, ""));
  if (!passwordOk || step === null) return false;
  // 같은 번호를 훔쳐서 30초 안에 다시 쓰는 것을 막습니다.
  await connectDB();
  await AuthAttempt.init();
  const used = await AuthAttempt.findOneAndUpdate(
    { _id: `admin-otp:${step}` },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((step + 3) * TOTP_PERIOD_SECONDS * 1000) } },
    { upsert: true, returnDocument: "after" },
  );
  return used.count === 1;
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
