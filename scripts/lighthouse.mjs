// Lighthouse CI (pnpm lighthouse). 먼저 pnpm build가 필요합니다.
// - 다른 서버와 겹치지 않게 빈 포트에 프로덕션 서버를 띄웁니다.
// - 결과는 외부로 올리지 않고 .lighthouseci/에 저장합니다(--upload.target=filesystem).
// - 기준(lighthouserc.json의 assert)을 밑돌면 실패하고, 점수 표를 실행 요약(GITHUB_STEP_SUMMARY)에 씁니다.
import { spawnSync } from "node:child_process";
import { appendFileSync, existsSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:net";
import { chromium } from "playwright";

const OUTPUT_DIR = ".lighthouseci/reports";

const freePort = () =>
  new Promise((resolve, reject) => {
    const server = createServer();
    server.unref();
    server.on("error", reject);
    server.listen(0, () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });

const port = await freePort();
rmSync(".lighthouseci", { recursive: true, force: true });

const result = spawnSync(
  "node",
  [
    "node_modules/@lhci/cli/src/cli.js",
    "autorun",
    "--config=lighthouserc.json",
    `--collect.url=http://localhost:${port}/`,
    `--collect.startServerCommand=node node_modules/next/dist/bin/next start -p ${port}`,
    "--upload.target=filesystem",
    `--upload.outputDir=${OUTPUT_DIR}`,
  ],
  {
    stdio: "inherit",
    // 따로 Chrome을 설치하지 않고 Playwright의 Chromium을 씁니다.
    env: { ...process.env, CHROME_PATH: chromium.executablePath() },
  },
);

const manifestPath = `${OUTPUT_DIR}/manifest.json`;
if (existsSync(manifestPath)) {
  const LABELS = {
    performance: "성능",
    accessibility: "접근성",
    "best-practices": "권장사항",
    seo: "SEO",
  };
  const runs = JSON.parse(readFileSync(manifestPath, "utf8")).filter(
    (run) => run.isRepresentativeRun,
  );
  const lines = [
    "### Lighthouse (대표 실행)",
    "",
    `| 주소 | ${Object.values(LABELS).join(" | ")} |`,
    `|---|${Object.keys(LABELS)
      .map(() => "---:")
      .join("|")}|`,
    ...runs.map(
      (run) =>
        `| ${new URL(run.url).pathname} | ${Object.keys(LABELS)
          .map((key) => Math.round((run.summary[key] ?? 0) * 100))
          .join(" | ")} |`,
    ),
    "",
  ];
  const text = lines.join("\n");
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${text}\n`);
  console.log(text);
}

process.exit(result.status ?? 1);
