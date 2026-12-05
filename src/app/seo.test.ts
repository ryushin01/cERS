// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

import { metadata as adminMetadata } from "./admin/layout";
import { metadata as financialMetadata } from "./financial/layout";
import { metadata as lawyerMetadata } from "./lawyer/layout";
import { metadata as loginMetadata } from "./page";
import robots from "./robots";
import sitemap from "./sitemap";

vi.mock("@components/login/LoginSection", () => ({ default: () => null }));
vi.mock("@components/layout", () => ({ LoginLayout: () => null }));

describe("robots", () => {
  it("공개 화면은 허용하고 업무 화면·API는 막으며 sitemap 주소를 알린다", () => {
    const result = robots();
    expect(result.rules).toEqual({
      userAgent: "*",
      allow: "/",
      disallow: ["/financial", "/admin", "/lawyer", "/api/"],
    });
    expect(result.sitemap).toBe("https://ers-ryushin01.ryushin01.workers.dev/sitemap.xml");
  });
});

describe("sitemap", () => {
  it("로그인 없이 볼 수 있는 공개 화면만 담는다", () => {
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toEqual(["https://ers-ryushin01.ryushin01.workers.dev/"]);
    for (const url of urls) {
      expect(url).not.toMatch(/\/(financial|admin|lawyer|api)(\/|$)/);
    }
  });
});

describe("페이지 metadata", () => {
  it("로그인 화면은 고유한 제목·설명을 갖고 색인을 막지 않는다", () => {
    expect(loginMetadata.title).toBe("로그인 - 전자등기 관리 시스템");
    expect(loginMetadata.description).toContain("의뢰");
    expect(loginMetadata.robots).toBeUndefined();
  });

  it("로그인 뒤 업무 화면은 색인하지 않는다", () => {
    for (const metadata of [financialMetadata, adminMetadata, lawyerMetadata]) {
      expect(metadata.robots).toEqual({ index: false, follow: false });
    }
  });

  it("어드민 제목 끝에는 '어드민'이 붙는다", () => {
    expect(adminMetadata.title).toMatchObject({ template: "%s - 전자등기 관리 시스템 어드민" });
  });
});
