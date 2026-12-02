import { test, expect } from "@playwright/test";
import mongoose from "mongoose";

const dbName = process.env.UTIU_E2E_DB!;
const password = "Learn-together-2026!";
// 1x1 PNG
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");

test.afterAll(async () => {
  // Only this run's randomly named database can be removed.
  if (!/^utiu_e2e_[a-f0-9]{16}$/.test(dbName)) throw new Error("Unsafe test database name");
  await mongoose.connect(process.env.MONGODB_URI!, { dbName, serverSelectionTimeoutMS: 10000 });
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test("post content grows with text and posts accept photos and files", async ({ page }) => {
  await page.goto("/register");
  await page.getByLabel("이름", { exact: true }).fill("게시판 테스트");
  await page.getByLabel("이메일", { exact: true }).fill(`posts-${dbName}@example.com`);
  await page.getByLabel("비밀번호", { exact: true }).fill(password);
  await page.getByLabel("비밀번호 확인", { exact: true }).fill(password);
  await page.getByRole("button", { name: "회원가입하고 시작하기" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/posts/new");
  const content = page.getByLabel("내용");
  await expect(content).toBeVisible();
  await page.waitForTimeout(800); // 페이지 등장 애니메이션이 끝날 때까지
  const startHeight = (await content.boundingBox())!.height;
  expect(startHeight).toBeLessThan(200);
  // 처음 화면에서 등록 버튼이 보여야 합니다.
  await expect(page.getByRole("button", { name: "등록하기" })).toBeInViewport();
  await content.fill(Array.from({ length: 25 }, (_, i) => `${i + 1}번째 줄`).join("\n"));
  expect((await content.boundingBox())!.height).toBeGreaterThan(startHeight + 200);

  await page.getByLabel("제목").fill("첨부 파일 테스트");
  const picker = page.locator(".file-drop input[type=file]");

  // 확장자만 png인 가짜 사진은 서버에서 거절합니다.
  await picker.setInputFiles({ name: "fake.png", mimeType: "image/png", buffer: Buffer.from("not an image") });
  await page.getByRole("button", { name: "등록하기" }).click();
  await expect(page.getByText("사진 파일이 아니거나 손상된 파일입니다.")).toBeVisible();
  await page.getByRole("button", { name: "fake.png 빼기" }).click();

  // 사진과 문서를 함께 올립니다.
  await picker.setInputFiles([
    { name: "dot.png", mimeType: "image/png", buffer: PNG },
    { name: "메모.txt", mimeType: "text/plain", buffer: Buffer.from("hello") },
  ]);
  await expect(page.locator(".attach-list li")).toHaveCount(2);
  await page.getByRole("button", { name: "등록하기" }).click();
  await expect(page).toHaveURL(/\/posts\/[a-f0-9]{24}$/);

  const image = page.getByRole("img", { name: "dot.png" });
  await expect(image).toBeVisible();
  const imageSrc = (await image.getAttribute("src"))!;
  const imageResponse = await page.request.get(imageSrc);
  expect(imageResponse.headers()["content-type"]).toBe("image/png");
  expect(imageResponse.headers()["content-disposition"]).toMatch(/^inline/);
  expect(Buffer.from(await imageResponse.body()).equals(PNG)).toBe(true);

  const fileLink = page.getByRole("link", { name: /메모\.txt/ });
  const fileResponse = await page.request.get((await fileLink.getAttribute("href"))!);
  expect(fileResponse.headers()["content-disposition"]).toMatch(/^attachment/);
  expect(fileResponse.headers()["x-content-type-options"]).toBe("nosniff");
  expect(await fileResponse.text()).toBe("hello");

  // 수정 화면에서 사진을 지우면 글에서도 사라집니다.
  const postUrl = page.url();
  await page.getByRole("link", { name: "수정" }).click();
  await page.getByRole("button", { name: "dot.png 삭제" }).click();
  await page.getByRole("button", { name: "수정 완료" }).click();
  await expect(page).toHaveURL(postUrl);
  await expect(page.getByRole("img", { name: "dot.png" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /메모\.txt/ })).toBeVisible();
  expect((await page.request.get(imageSrc)).status()).toBe(404);
});
