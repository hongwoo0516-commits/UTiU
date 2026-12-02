import "server-only";
import { cookies } from "next/headers";

export type Theme = "dark" | "light";

/** 사용자가 고른 테마. 고른 적이 없으면 어두운 테마입니다. */
export async function getTheme(): Promise<Theme> {
  return (await cookies()).get("theme")?.value === "light" ? "light" : "dark";
}
