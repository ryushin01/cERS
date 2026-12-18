// @vitest-environment node
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { getSecurityHeaders } from "./security-headers";

// public/_headers(Workers 정적 자산)의 "/*" 규칙을 { 이름: 값 }으로 읽음
function readStaticHeaders() {
  const text = readFileSync(join(process.cwd(), "public/_headers"), "utf-8");
  const headers: Record<string, string> = {};
  for (const line of text.split("\n")) {
    // 들여쓴 줄만 헤더(주석·경로 줄 제외)
    const match = /^\s+([\w-]+):\s*(.+)$/.exec(line);
    if (match) headers[match[1]] = match[2].trim();
  }
  return headers;
}

describe("보안 헤더", () => {
  it("운영 응답에 보안 헤더 6개를 모두 싣는다", () => {
    const keys = getSecurityHeaders().map(({ key }) => key);

    expect(keys).toEqual(
      expect.arrayContaining([
        "Content-Security-Policy",
        "Strict-Transport-Security",
        "X-Content-Type-Options",
        "Referrer-Policy",
        "X-Frame-Options",
        "Permissions-Policy",
      ]),
    );
  });

  it("Storybook iframe이 열리도록 같은 출처 안의 틀만 허용한다", () => {
    const headers = Object.fromEntries(getSecurityHeaders().map(({ key, value }) => [key, value]));

    expect(headers["X-Frame-Options"]).toBe("SAMEORIGIN");
    expect(headers["Content-Security-Policy"]).toContain("frame-ancestors 'self'");
    expect(headers["Strict-Transport-Security"]).toMatch(/max-age=\d+/);
  });

  it("Workers 정적 자산(public/_headers)도 같은 값을 쓴다", () => {
    const expected = Object.fromEntries(getSecurityHeaders().map(({ key, value }) => [key, value]));

    expect(readStaticHeaders()).toEqual(expected);
  });

  it("개발 서버에서는 HSTS를 빼고 React Refresh용 eval을 허용한다", () => {
    const headers = getSecurityHeaders({ isDev: true });
    const csp = headers.find(({ key }) => key === "Content-Security-Policy")?.value;

    expect(headers.some(({ key }) => key === "Strict-Transport-Security")).toBe(false);
    expect(csp).toContain("'unsafe-eval'");
    expect(getSecurityHeaders()[0].value).not.toContain("'unsafe-eval'");
  });

  it("실제 API 모드에서는 API 출처로의 요청과 이미지를 허용한다", () => {
    const csp = getSecurityHeaders({ apiOrigin: "https://api.example.com" }).find(
      ({ key }) => key === "Content-Security-Policy",
    )?.value;

    expect(csp).toContain("connect-src 'self' https://api.example.com");
    expect(csp).toContain("img-src 'self' data: blob: https://api.example.com");
  });
});
