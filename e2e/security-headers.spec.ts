import { expect, test } from "@playwright/test";

/*
 * 보안 헤더 검사 (실제 프로덕션 빌드)
 * - 화면(/)과 Storybook(/storybook/index.html) 응답에 보안 헤더 6개가 실리고, 사용 기술(x-powered-by)을 알리지 않는지
 * - CSP 때문에 화면·Storybook이 깨지지 않는지(콘솔의 CSP 위반 0건, Storybook 미리보기 iframe이 뜸)
 */
const REQUIRED = [
  "content-security-policy",
  "strict-transport-security",
  "x-content-type-options",
  "referrer-policy",
  "x-frame-options",
  "permissions-policy",
];

for (const path of ["/", "/storybook/index.html"]) {
  test(`${path} 응답에 보안 헤더가 있다`, async ({ request }) => {
    const response = await request.get(path);
    const headers = response.headers();

    for (const name of REQUIRED) expect.soft(headers[name], name).toBeTruthy();
    expect(headers["x-frame-options"]).toBe("SAMEORIGIN");
    expect(headers["x-powered-by"]).toBeUndefined();
  });
}

test("CSP가 화면과 Storybook을 막지 않는다", async ({ page }) => {
  const violations: string[] = [];
  page.on("console", (message) => {
    if (/Content Security Policy/i.test(message.text())) violations.push(message.text());
  });

  await page.goto("/");
  await expect(page.getByRole("button", { name: /로그인/ })).toBeVisible();

  await page.goto("/storybook/index.html");
  await expect(
    page.frameLocator("#storybook-preview-iframe").getByRole("heading", { name: "cERS Storybook" }),
  ).toBeVisible();

  expect(violations).toEqual([]);
});
