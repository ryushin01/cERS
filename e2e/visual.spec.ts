import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

import { login, settle, type UserType } from "./helpers";

/*
 * 시각 회귀 (pnpm test:visual)
 * 주요 화면을 기준 이미지(e2e/visual.spec.ts-snapshots/*-linux.png)와 비교하고, 같은 화면을 axe로 검사합니다.
 * 기준 이미지는 Playwright 공식 Docker 이미지(Linux)에서 만듭니다. 글꼴 렌더링이 OS마다 달라
 * macOS 등에서는 scripts/visual.sh가 같은 Docker 이미지 안에서 실행합니다.
 * 바닥글(PC)·하단 메뉴(모바일)는 sticky라 전체 페이지 이미지에서 첫 화면 아래쪽 위치에 찍힙니다(의도한 배치).
 * 화면을 의도해서 바꿨다면 `pnpm test:visual:update`로 기준 이미지를 다시 만들고 차이를 확인해 커밋합니다.
 */

// 목업 데이터와 화면의 날짜(오늘 기준 기간 등)가 실행 날짜에 따라 바뀌지 않게 시각을 고정합니다.
const FIXED_NOW = new Date("2026-11-20T10:00:00+09:00");

type Screen = { name: string; path: string; user?: UserType };

const SCREENS: Screen[] = [
  { name: "login", path: "/" },
  { name: "financial-home", path: "/financial/home", user: "financial" },
  { name: "financial-request-list", path: "/financial/request-list", user: "financial" },
  { name: "financial-status-inquiry", path: "/financial/status-inquiry", user: "financial" },
  { name: "admin-assign", path: "/admin/assign", user: "admin" },
  { name: "admin-registration", path: "/admin/registration", user: "admin" },
  { name: "admin-statistics", path: "/admin/statistics", user: "admin" },
];

const VIEWPORTS = [
  { name: "pc", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
];

async function open(page: Page, screen: Screen) {
  await page.clock.setFixedTime(FIXED_NOW);
  if (screen.user) await login(page, screen.user);
  await page.goto(screen.path);
  await settle(page);
  // 이미지(로고·표 안 그림)까지 디코딩된 뒤 비교합니다.
  await page.evaluate(() =>
    Promise.all(Array.from(document.images, (image) => image.decode().catch(() => undefined))),
  );
}

for (const viewport of VIEWPORTS) {
  test.describe(viewport.name, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } });

    for (const screen of SCREENS) {
      test(`${screen.name}: 기준 이미지와 같고 axe 위반이 없다`, async ({ page }) => {
        await open(page, screen);

        await expect(page).toHaveScreenshot(`${screen.name}-${viewport.name}.png`, {
          fullPage: true,
          animations: "disabled",
          caret: "hide",
        });

        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(violations.map(({ id, nodes }) => `${id} ${nodes[0].target.join(" ")}`)).toEqual([]);
      });
    }
  });
}
