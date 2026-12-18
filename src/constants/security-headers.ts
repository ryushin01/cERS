/**
 * @name security-headers
 * @description 모든 응답에 붙이는 보안 헤더. next.config.ts의 headers()(Worker·Next 서버가 응답하는 화면)와
 * public/_headers(Cloudflare Workers 정적 자산, /storybook 등)가 같은 값을 쓰며, 단위 시험이 두 곳이 같은지 확인합니다.
 */

type SecurityHeader = { key: string; value: string };

type Options = {
  // 개발 서버는 React Refresh가 eval을 쓰고 https://localhost에 HSTS가 남으면 다른 로컬 서버가 막히므로 따로 둡니다.
  isDev?: boolean;
  // 실제 API 모드(NEXT_PUBLIC_DEMO_MODE=false)에서 API·등기자료 이미지를 받을 출처
  apiOrigin?: string;
};

// 다음·카카오 우편번호: 스크립트는 t1.daumcdn.net(서비스 안내에 따라 옮길 t1.kakaocdn.net도 허용), 검색 화면은 iframe(postcode.map.kakao.com, 예전 주소 daum)
// 출처에 scheme을 붙이지 않아 https 페이지에서는 https만, 로컬 http 페이지에서는 http·https를 허용합니다.
const POSTCODE_SCRIPTS = ["t1.daumcdn.net", "t1.kakaocdn.net"];
const POSTCODE_FRAMES = ["postcode.map.kakao.com", "postcode.map.daum.net"];

export function getSecurityHeaders({ isDev = false, apiOrigin }: Options = {}): SecurityHeader[] {
  const api = apiOrigin ? [apiOrigin] : [];
  const directives = [
    "default-src 'self'",
    // Next.js가 페이지마다 넣는 인라인 스크립트 때문에 'unsafe-inline'(nonce는 화면을 동적 렌더링으로 바꿔 Workers CPU 한도에 닿음)
    [
      "script-src 'self' 'unsafe-inline'",
      ...(isDev ? ["'unsafe-eval'"] : []),
      ...POSTCODE_SCRIPTS,
    ].join(" "),
    // antd·swiper·Storybook이 인라인 스타일을 씀
    "style-src 'self' 'unsafe-inline'",
    ["img-src 'self' data: blob:", ...api].join(" "),
    "font-src 'self' data:",
    ["connect-src 'self'", ...api].join(" "),
    // Storybook 미리보기 iframe(같은 출처)과 우편번호 검색 iframe
    ["frame-src 'self'", ...POSTCODE_FRAMES].join(" "),
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    // Storybook이 같은 출처 iframe으로 화면을 띄우므로 자기 출처만 허용(X-Frame-Options SAMEORIGIN과 같은 뜻)
    "frame-ancestors 'self'",
  ];

  return [
    { key: "Content-Security-Policy", value: directives.join("; ") },
    // 공용 workers.dev 주소라 preload 목록에는 올리지 않음
    ...(isDev
      ? []
      : [{ key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }]),
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "X-Frame-Options", value: "SAMEORIGIN" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
    },
  ];
}
