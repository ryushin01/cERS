import { expect, test } from "@playwright/test";

import { login, PAGES, settle, type UserType } from "./helpers";

import type { Page } from "@playwright/test";

/*
 * 보안 헤더 QA 시험 (이슈 #66 수용 기준 AC1·AC3)
 * - AC1: HSTS에 max-age가 있고, 정적 자산(_next/static)에도 헤더가 실린다
 * - AC3: 로그인 뒤 모든 화면과 Storybook Docs 페이지에서 CSP 위반(securitypolicyviolation)이 0건이다
 */

// 브라우저가 CSP로 막은 요청을 콘솔 문구가 아니라 표준 이벤트로 모읍니다(문구는 브라우저마다 다름).
async function collectViolations(page: Page) {
  await page.addInitScript(() => {
    const store: string[] = [];
    Object.defineProperty(window, "__cspViolations", { value: store });
    document.addEventListener("securitypolicyviolation", (event) => {
      store.push(`${event.violatedDirective} ${event.blockedURI}`);
    });
  });
}

function readViolations(page: Page) {
  return page.evaluate(() => {
    const value: unknown = Reflect.get(window, "__cspViolations");
    return Array.isArray(value) ? value.map(String) : [];
  });
}

test("HSTS에 max-age가 있고 정적 자산에도 보안 헤더가 실린다", async ({ page, request }) => {
  const root = await request.get("/");
  expect(root.headers()["strict-transport-security"]).toMatch(/max-age=\d+/);

  // 화면이 실제로 불러오는 스크립트 하나를 골라 정적 자산 응답을 확인합니다.
  await page.goto("/");
  const scriptSrc = await page.locator('script[src*="/_next/static/"]').first().getAttribute("src");
  expect(scriptSrc).toBeTruthy();
  const asset = await request.get(scriptSrc ?? "");
  expect(asset.ok()).toBe(true);
  expect(asset.headers()["content-security-policy"]).toContain("frame-ancestors 'self'");
  expect(asset.headers()["x-content-type-options"]).toBe("nosniff");
});

for (const userType of ["financial", "admin"] satisfies UserType[]) {
  test(`${userType} 모든 화면에서 CSP 위반이 없다`, async ({ page }) => {
    await collectViolations(page);
    await login(page, userType);

    const found: string[] = [];
    for (const path of PAGES[userType]) {
      await page.goto(path);
      await settle(page);
      found.push(...(await readViolations(page)).map((v) => `${path}: ${v}`));
    }
    expect(found).toEqual([]);
  });
}

test("Storybook Docs 페이지에서 CSP 위반이 없다", async ({ page, request }) => {
  const index: unknown = await (await request.get("/storybook/index.json")).json();
  const entries =
    typeof index === "object" && index !== null ? Object.values(Reflect.get(index, "entries")) : [];
  const docs = entries
    .map((entry: unknown) =>
      typeof entry === "object" && entry !== null && Reflect.get(entry, "type") === "docs"
        ? String(Reflect.get(entry, "id"))
        : null,
    )
    .filter((id): id is string => id !== null)
    .slice(0, 3);
  expect(docs.length).toBeGreaterThan(0);

  await collectViolations(page);
  const found: string[] = [];
  for (const id of docs) {
    await page.goto(`/storybook/iframe.html?id=${id}&viewMode=docs`);
    await expect(page.locator("#storybook-docs")).toBeVisible();
    await page.waitForLoadState("networkidle");
    found.push(...(await readViolations(page)).map((v) => `${id}: ${v}`));
  }
  expect(found).toEqual([]);
});
