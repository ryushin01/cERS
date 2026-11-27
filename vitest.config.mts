import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import react from "@vitejs/plugin-react";
import { playwright } from "@vitest/browser-playwright";
import tsconfigPaths from "vite-tsconfig-paths";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // pnpm test:coverage. 실행 코드만 측정합니다. (스토리·테스트·타입·목업 제외)
    coverage: {
      provider: "v8",
      // json-summary는 CI 실행 요약 표(scripts/coverage-summary.mjs)에 씁니다.
      reporter: ["text-summary", "html", "json-summary"],
      include: ["src/**/*.{ts,tsx}"],
      exclude: [
        "src/**/*.stories.tsx",
        "src/**/*.test.{ts,tsx}",
        "src/stories/**",
        "src/test/**",
        "src/types/**",
        "src/mocks/**",
      ],
      /*
       * 기준(pnpm test:coverage가 밑돌면 실패)
       * - 로직 계층(hooks·utils·services·stores·middleware): 80%
       * - 전체: 도입 시점(v2.8.4) 측정값을 기준선으로 둡니다. 올릴 수는 있어도 내리지 않습니다.
       */
      thresholds: {
        statements: 77,
        branches: 61,
        functions: 70,
        lines: 77,
        "src/{hooks,utils,services,stores}/**": {
          statements: 80,
          branches: 80,
          functions: 80,
          lines: 80,
        },
        "src/middleware.ts": { statements: 80, branches: 80, functions: 80, lines: 80 },
      },
    },
    projects: [
      /*
       * 단위·통합 테스트 (pnpm test, 커밋 전 검사)
       * - tsconfig.json의 paths(@components, @hooks, @icons24 등)를 그대로 읽습니다.
       * - 기본은 브라우저 환경(jsdom)입니다. 서버 코드(middleware 등)는 파일 맨 위에 `// @vitest-environment node`를 적습니다.
       */
      {
        plugins: [tsconfigPaths(), react()],
        test: {
          name: "unit",
          // 커버리지 측정 중에는 큰 화면 통합 테스트가 기본값 5초를 넘길 수 있음
          testTimeout: 15000,
          environment: "jsdom",
          setupFiles: ["./vitest.setup.ts"],
          include: ["src/**/*.test.{ts,tsx}"],
          restoreMocks: true,
        },
      },
      /*
       * 스토리 테스트 (pnpm test:storybook, CI)
       * - 모든 스토리를 실제 브라우저(Chromium)에서 렌더링하고, play 함수와 접근성 검사(axe)를 실행합니다.
       * - Storybook 설정(.storybook)의 Vite 설정·데코레이터를 그대로 사용합니다.
       */
      {
        plugins: [storybookTest({ configDir: ".storybook" })],
        test: {
          name: "storybook",
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: "chromium" }],
          },
          setupFiles: ["./.storybook/vitest.setup.ts"],
        },
      },
    ],
  },
});
