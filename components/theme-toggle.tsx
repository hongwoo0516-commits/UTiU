"use client";

import { useState } from "react";
import { Moon, Sun } from "lucide-react";

// 어두운 테마 ↔ 밝은 테마. 선택은 쿠키에 1년간 저장해 다음 방문에도 그대로 보입니다.
export function ThemeToggle({ initial }: { initial: "dark" | "light" }) {
  const [theme, setTheme] = useState(initial);
  const next = theme === "dark" ? "light" : "dark";
  return <button
    type="button"
    className="theme-toggle"
    aria-label={next === "light" ? "밝은 테마로 바꾸기" : "어두운 테마로 바꾸기"}
    title={next === "light" ? "밝은 테마" : "어두운 테마"}
    onClick={() => {
      document.documentElement.dataset.theme = next;
      document.cookie = `theme=${next}; path=/; max-age=31536000; samesite=lax`;
      setTheme(next);
    }}
  >{theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}</button>;
}
