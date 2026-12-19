import bundleAnalyzer from "@next/bundle-analyzer";

import { getSecurityHeaders } from "./src/constants/security-headers";

import type { NextConfig } from "next";

// ANALYZE=true일 때만 번들 분석 보고서를 만든다(평소 빌드 결과는 그대로).
const withBundleAnalyzer = bundleAnalyzer({ enabled: process.env.ANALYZE === "true" });

// 실제 API 모드일 때만 API 출처를 CSP에 더한다(데모는 목업 어댑터라 같은 출처만 씀).
const apiURI = process.env.NEXT_PUBLIC_API_URI;
const apiOrigin =
  process.env.NEXT_PUBLIC_DEMO_MODE === "false" && apiURI && URL.canParse(apiURI)
    ? new URL(apiURI).origin
    : undefined;

const nextConfig: NextConfig = {
  output: "standalone",
  reactStrictMode: true,
  // 응답에 x-powered-by: Next.js를 싣지 않음(사용 기술 노출 줄이기)
  poweredByHeader: false,
  // 보안 헤더. Workers 정적 자산(/storybook 등)은 여기를 거치지 않아 public/_headers에 같은 값을 둡니다.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: getSecurityHeaders({ isDev: process.env.NODE_ENV === "development", apiOrigin }),
      },
    ];
  },
  // membGbCd (사용자 구분 코드)
  // 00 : 금융기관
  // 10 : 법무대리인
  // 20 : 관리자
  async redirects() {
    return [
      // Storybook 빌드 결과물(public/storybook)은 정적 파일이라 폴더 주소로는 열리지 않으므로 index.html로 이동
      // (rewrite로 연결하면 주소가 /storybook으로 남아 상대 경로 파일(./sb-manager 등)을 찾지 못함)
      { source: "/storybook", destination: "/storybook/index.html", permanent: false },
      {
        source: "/",
        destination: "/financial/home",
        permanent: false,
        has: [
          {
            type: "cookie",
            key: "membGbCd",
            value: "00",
          },
        ],
      },
      {
        source: "/",
        destination: "/admin/assign",
        permanent: false,
        has: [
          {
            type: "cookie",
            key: "membGbCd",
            value: "20",
          },
        ],
      },
    ];
  },
};

export default withBundleAnalyzer(nextConfig);
