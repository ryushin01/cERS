// Vitest 커버리지(coverage/coverage-summary.json)를 표로 정리합니다.
// CI에서는 실행 요약(GITHUB_STEP_SUMMARY)에, 로컬에서는 터미널에 씁니다.
import { appendFileSync, readFileSync } from "node:fs";
import { relative } from "node:path";

const METRICS = [
  ["lines", "줄"],
  ["statements", "구문"],
  ["functions", "함수"],
  ["branches", "분기"],
];
// vitest.config.mts의 thresholds와 같은 기준
const LOGIC = /^src\/(hooks|utils|services|stores)\/|^src\/middleware\.ts$/;
const BASELINE = { lines: 77, statements: 77, functions: 70, branches: 61 };
const LOGIC_THRESHOLD = 80;

const summary = JSON.parse(readFileSync("coverage/coverage-summary.json", "utf8"));

const groups = new Map();
const add = (name, file) => {
  const group = groups.get(name) ?? Object.fromEntries(METRICS.map(([m]) => [m, [0, 0]]));
  for (const [metric] of METRICS) {
    group[metric][0] += file[metric].covered;
    group[metric][1] += file[metric].total;
  }
  groups.set(name, group);
};

for (const [path, file] of Object.entries(summary)) {
  if (path === "total") continue;
  const rel = relative(process.cwd(), path);
  if (LOGIC.test(rel)) add("로직 계층", file);
  const [, folder] = rel.split("/");
  add(`src/${folder.endsWith(".ts") || folder.endsWith(".tsx") ? folder : `${folder}/`}`, file);
}

const pct = ([covered, total]) => (total === 0 ? 100 : (covered / total) * 100);
const row = (name, values, threshold) =>
  `| ${name} | ${METRICS.map(([m]) => `${values(m).toFixed(1)}%`).join(" | ")} | ${threshold} |`;

const lines = [
  "### 단위 테스트 커버리지 (Vitest, v8)",
  "",
  `| 영역 | ${METRICS.map(([, label]) => label).join(" | ")} | 기준 |`,
  `|---|${METRICS.map(() => "---:").join("|")}|---|`,
  row(
    "**전체**",
    (m) => summary.total[m].pct,
    `기준선 ${METRICS.map(([m]) => BASELINE[m]).join("/")}%`,
  ),
  row("**로직 계층**", (m) => pct(groups.get("로직 계층")[m]), `${LOGIC_THRESHOLD}%`),
  ...[...groups.keys()]
    .filter((name) => name !== "로직 계층")
    .sort()
    .map((name) => row(name, (m) => pct(groups.get(name)[m]), "")),
  "",
];

const text = lines.join("\n");
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${text}\n`);
console.log(text);
