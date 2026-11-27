#!/usr/bin/env bash
# 시각 회귀(pnpm test:visual)를 Playwright 공식 Docker 이미지(Linux) 안에서 실행합니다.
# 글꼴 렌더링이 OS·배포판마다 달라, 기준 이미지를 만들 때와 비교할 때 모두 같은 이미지를 씁니다.
# 먼저 pnpm build가 필요합니다. 인자는 Playwright에 그대로 넘깁니다(예: --update-snapshots).
set -euo pipefail

cd "$(dirname "$0")/.."

PLAYWRIGHT_VERSION=$(node -p 'require("@playwright/test/package.json").version')
IMAGE="mcr.microsoft.com/playwright:v${PLAYWRIGHT_VERSION}-noble"
PNPM_VERSION=$(node -p 'require("./package.json").packageManager.split("@")[1].split("+")[0]')

# 컨테이너 안: 바로 실행
if [ "${CERS_IN_DOCKER:-}" = "1" ]; then
  exec node node_modules/@playwright/test/cli.js test --project=visual "$@"
fi

if [ ! -d .next ]; then
  echo "먼저 pnpm build를 실행하세요." >&2
  exit 1
fi

args=(
  run --rm --init --ipc=host
  --name "cers-visual-$$"
  -e CI -e CERS_IN_DOCKER=1
  -v "$PWD:/work" -w /work
)

if [ "$(uname -s)" = "Linux" ]; then
  # Linux(CI): 호스트의 node_modules를 그대로 씀
  exec docker "${args[@]}" "$IMAGE" bash scripts/visual.sh "$@"
fi

# macOS 등: 호스트 node_modules는 OS가 달라 쓰지 않고, Docker 볼륨에 Linux용으로 따로 설치
args+=(-v cers-visual-node-modules:/work/node_modules -v cers-visual-pnpm-store:/pnpm-store)
exec docker "${args[@]}" "$IMAGE" bash -c "
  npx -y pnpm@${PNPM_VERSION} install --frozen-lockfile --store-dir /pnpm-store --ignore-scripts >/dev/null &&
  bash scripts/visual.sh $(printf '%q ' "$@")
"
