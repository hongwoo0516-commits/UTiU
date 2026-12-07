import { createHmac, timingSafeEqual } from "node:crypto";

// 시간 기반 OTP(RFC 6238). Microsoft/Google Authenticator, 아이폰 암호 앱과 같은 방식입니다.
// 비밀 키와 현재 시각(30초 단위)으로 6자리 번호를 계산합니다.
export const TOTP_PERIOD_SECONDS = 30;
const DIGITS = 6;
const BASE32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function base32Decode(input: string) {
  const clean = input.replace(/[\s=-]/g, "").toUpperCase();
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (const char of clean) {
    const index = BASE32.indexOf(char);
    if (index < 0) throw new Error("Invalid base32 secret");
    value = (value << 5) | index;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

export function base32Encode(bytes: Buffer) {
  let bits = 0;
  let value = 0;
  let output = "";
  for (const byte of bytes) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += BASE32[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) output += BASE32[(value << (5 - bits)) & 31];
  return output;
}

export function currentStep(now = Date.now()) {
  return Math.floor(now / 1000 / TOTP_PERIOD_SECONDS);
}

export function totpCode(secret: Buffer, step: number) {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));
  const hmac = createHmac("sha1", secret).update(counter).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const binary = hmac.readUInt32BE(offset) & 0x7fffffff;
  return String(binary % 10 ** DIGITS).padStart(DIGITS, "0");
}

/** 맞으면 그 번호의 시간 단계(step)를, 틀리면 null을 돌려줍니다. 휴대폰 시계 오차를 생각해 앞뒤 30초까지 허용합니다. */
export function verifyTotp(secret: Buffer, input: string, now = Date.now()) {
  if (!/^\d{6}$/.test(input)) return null;
  const step = currentStep(now);
  let matched: number | null = null;
  for (const candidate of [step - 1, step, step + 1]) {
    const expected = Buffer.from(totpCode(secret, candidate));
    // 모든 후보를 끝까지 비교해 응답 시간으로 정답을 알 수 없게 합니다.
    if (timingSafeEqual(expected, Buffer.from(input)) && matched === null) matched = candidate;
  }
  return matched;
}
