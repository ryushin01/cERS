import { expect, test } from "@playwright/test";

/*
 * 아이콘과 공유 미리보기(OG) 링크 검사 (실제 프로덕션 빌드)
 * - 파비콘·홈 화면 아이콘·매니페스트 아이콘이 실제 그림으로 열리고, PNG는 표기한 크기와 같은지
 * - 공유 미리보기 이미지 주소가 localhost가 아닌 https 절대 주소이고, 그 경로의 파일이 있는지
 * 운영의 og:image가 기본값 localhost를 가리켜 메신저·SNS 미리보기 그림이 비던 문제(v2.2.4)를 다시 겪지 않게 합니다.
 */
test("아이콘과 공유 미리보기 링크가 실제 그림을 가리킨다", async ({ page, request }) => {
  await page.goto("/");

  const ogImage = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect(ogImage, "og:image").toMatch(/^https:\/\//);
  expect(ogImage, "og:image").not.toContain("localhost");
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute("content", ogImage!);

  // 운영 주소 대신 이 빌드에서 같은 경로의 파일을 받습니다.
  const og = await request.get(new URL(ogImage!).pathname);
  expect(og.ok(), "og:image 파일").toBe(true);
  expect(og.headers()["content-type"], "og:image 형식").toMatch(/^image\//);

  const icons = await page
    .locator('link[rel="icon"], link[rel="apple-touch-icon"]')
    .evaluateAll((links) =>
      links.map((link) => ({
        href: link.getAttribute("href")!,
        sizes: link.getAttribute("sizes"),
      })),
    );
  expect(icons.length, "아이콘 링크").toBeGreaterThan(0);

  const manifestHref = await page.locator('link[rel="manifest"]').getAttribute("href");
  const manifest = (await (await request.get(manifestHref!)).json()) as {
    icons: { src: string; sizes?: string }[];
  };
  icons.push(...manifest.icons.map(({ src, sizes }) => ({ href: src, sizes: sizes ?? null })));

  for (const { href, sizes } of icons) {
    const response = await request.get(href);
    expect.soft(response.ok(), `${href} 응답`).toBe(true);
    const type = response.headers()["content-type"] ?? "";
    expect.soft(type, `${href} 형식`).toMatch(/^image\//);
    if (type.startsWith("image/png") && sizes) {
      // PNG 머리(IHDR)의 너비·높이
      const body = await response.body();
      const actual = `${body.readUInt32BE(16)}x${body.readUInt32BE(20)}`;
      expect.soft(actual, `${href} 크기`).toBe(sizes);
    }
  }
});

/*
 * 검색엔진 안내 검사 (실제 프로덕션 빌드)
 * - robots.txt: 공개 화면은 허용, 업무 화면·API는 막고 sitemap 주소를 알림
 * - sitemap.xml: 공개 화면(로그인)만 담고 업무 화면은 없음
 * - 홈: 고유한 제목·서비스 설명·대표 주소
 */
test("robots.txt와 sitemap.xml이 공개 화면만 안내한다", async ({ request }) => {
  const robots = await request.get("/robots.txt");
  expect(robots.ok(), "robots.txt 응답").toBe(true);
  const robotsText = await robots.text();
  expect(robotsText).toContain("Allow: /");
  for (const path of ["/financial", "/admin", "/lawyer", "/api/"]) {
    expect(robotsText, path).toContain(`Disallow: ${path}`);
  }
  expect(robotsText).toMatch(/Sitemap: https:\/\/\S+\/sitemap\.xml/);

  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok(), "sitemap.xml 응답").toBe(true);
  const xml = await sitemap.text();
  expect(xml).toContain("<loc>https://ers-ryushin01.ryushin01.workers.dev/</loc>");
  expect(xml).not.toMatch(/\/(financial|admin|lawyer)/);
});

test("홈과 업무 화면의 제목·설명·색인 설정", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("로그인 - 전자등기 관리 시스템");
  const description = await page.locator('meta[name="description"]').getAttribute("content");
  expect(description).toContain("의뢰");
  expect(description).not.toBe("홈 페이지");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://ers-ryushin01.ryushin01.workers.dev",
  );
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
});
