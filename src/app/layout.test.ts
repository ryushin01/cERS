// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

import { metadata } from "./layout";

vi.mock("@components/common/Provider", () => ({ default: () => null }));
vi.mock("@components/common/ToastPopup", () => ({ default: () => null }));
vi.mock("pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css", () => ({}));
vi.mock("@styles/globals.css", () => ({}));

describe("루트 metadata", () => {
  it("운영 주소·제목 템플릿·한국어 설명·공유 미리보기·대표 주소를 갖는다", () => {
    expect(metadata.metadataBase?.toString()).toBe("https://ers-ryushin01.ryushin01.workers.dev/");
    expect(metadata.title).toEqual({
      default: "전자등기 관리 시스템",
      template: "%s - 전자등기 관리 시스템",
    });
    expect(metadata.description).toMatch(/전자등기 의뢰.*배정.*공지/);
    expect(metadata.alternates?.canonical).toBe("./");
    expect(metadata.openGraph).toMatchObject({ locale: "ko_KR", type: "website" });
    expect(metadata.twitter).toMatchObject({ card: "summary_large_image" });
  });
});
