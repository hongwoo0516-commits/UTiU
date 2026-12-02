import { test, expect } from "@playwright/test";

const shots = process.env.UTIU_SHOT_DIR;

test("theme toggle switches between dark and light and is remembered", async ({ page }) => {
  await page.goto("/");
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-theme", "dark");
  const darkBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);

  await page.getByRole("button", { name: "밝은 테마로 바꾸기" }).click();
  await expect(html).toHaveAttribute("data-theme", "light");
  const lightBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(lightBg).not.toBe(darkBg);

  // 새로고침과 다른 페이지에서도 밝은 테마가 유지됩니다.
  await page.reload();
  await expect(html).toHaveAttribute("data-theme", "light");
  await page.waitForTimeout(900);
  if (shots) await page.screenshot({ path: `${shots}/light-home.png`, fullPage: true });
  await page.goto("/about");
  await expect(html).toHaveAttribute("data-theme", "light");
  await page.waitForTimeout(900);
  if (shots) await page.screenshot({ path: `${shots}/light-about.png`, fullPage: true });

  await page.getByRole("button", { name: "어두운 테마로 바꾸기" }).click();
  await expect(html).toHaveAttribute("data-theme", "dark");
});
