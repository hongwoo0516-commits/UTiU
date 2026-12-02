import { test, expect } from "@playwright/test";

test("site always uses the light theme", async ({ page }) => {
  for (const route of ["/", "/about", "/posts", "/login"]) {
    await page.goto(route);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  }
  // 예전에 어두운 테마를 골라 둔 쿠키가 있어도 밝은 테마로 보입니다.
  await page.context().addCookies([{ name: "theme", value: "dark", url: "http://localhost:3100" }]);
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.getByRole("button", { name: /테마로 바꾸기/ })).toHaveCount(0);
});
