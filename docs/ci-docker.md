# CI · Docker

## CI (GitHub Actions)

`main`에 푸시하거나 PR을 올리면 `.github/workflows/ci.yml`이 실행됩니다.

| 작업 | 내용 |
|---|---|
| Changed files | PR에서 바뀐 파일이 문서(`*.md`, `docs/`)뿐이면 아래 두 작업을 건너뜁니다(건너뛴 작업은 필수 검사에서 통과로 처리). |
| Lint · Typecheck · Test · Storybook test · Build · E2E | `.nvmrc`의 Node 22와 `packageManager`의 pnpm으로 `pnpm check`를 실행합니다(lint → 서식 → 타입 → 커버리지 → 스토리 테스트 → 빌드 → 번들 크기 → E2E → 시각 회귀 → Lighthouse). 커버리지 표와 Lighthouse 점수 표는 실행 요약에 남고, 빌드는 한 번만 해 뒤 검사가 재사용합니다. 실패하면 보고서·스크린샷·커버리지·Lighthouse 결과를 3일 보관합니다. main 보호의 필수 검사는 이 작업 하나입니다. |
| Docker image (production) | 운영용 Dockerfile로 이미지를 빌드하고, 컨테이너를 실행해 3000번 포트의 앱과 `/storybook/index.html` 응답 확인. 필수 검사는 아니므로 병합 전에 이 작업도 통과했는지 직접 확인합니다(`gh pr checks`). |

시간 줄이기: pnpm 저장소·Playwright 브라우저·Next.js·Storybook 빌드 캐시, E2E 워커 4개, 같은 브랜치의 이전 실행 취소(concurrency), 시각 회귀용 Docker 이미지는 검사와 동시에 미리 받기.

### 기준·예산

| 항목 | 기준 | 설정 |
|---|---|---|
| 커버리지(로직 계층: hooks·utils·services·stores·middleware) | 줄·구문·함수·분기 80% | `vitest.config.mts` |
| 커버리지(전체) | 도입 시점 기준선: 줄 77%, 구문 77%, 함수 70%, 분기 61% | `vitest.config.mts` |
| 번들 크기(brotli) | 앱 JS 전체 560 kB(측정 517 kB), CSS 전체 38 kB(측정 37.99 kB, v2.8.12에서 어드민 글꼴로 32 → 38) | `.size-limit.json` |
| Lighthouse(로그인 화면, 데스크톱) | 성능 90점, 접근성·권장사항·SEO 95점 이상(도입 시 CI 측정 모두 100점, 3회 실행) | `lighthouserc.json` |
| 시각 회귀 | 기준 이미지와 픽셀 비교(PC 1440×900, 모바일 390×844, 7개 화면) | `e2e/visual.spec.ts`, `e2e/__screenshots__/` |

기준 이미지는 OS마다 글꼴 렌더링이 달라 Playwright 공식 Docker 이미지(`mcr.microsoft.com/playwright:v<버전>-noble`) 안에서 만들고 비교합니다. 화면을 의도해서 바꿨다면 `pnpm build` → `pnpm test:visual:update`로 다시 만들고 바뀐 이미지를 확인해 커밋합니다. CI에서는 기준 이미지가 없으면 만들지 않고 실패합니다.

## 의존성 자동 업데이트 (Dependabot)

기존 스택(메이저 버전)을 유지하면서 보안·버그 수정만 받습니다. 설정은 `.github/dependabot.yml`입니다.

| 대상 | 주기 | 내용 |
|---|---|---|
| npm(pnpm) | 매주 월요일 09:00 | 같은 메이저 안의 패치·마이너만, 운영 의존성과 개발 도구를 각각 한 PR로 묶어서 제안 |
| GitHub Actions | 매월 | CI에서 쓰는 액션의 패치·마이너 |

- 메이저 업그레이드는 제안하지 않습니다. 필요할 때 직접 계획해서 진행합니다.
- 출시 후 14일이 지난 버전만 제안합니다.
- `@types/node`는 실행 환경(Node 22)과 같은 22.x로 유지합니다.
- 정확한 버전으로 고정한 `next`·`axios`도 같은 메이저 안의 새 버전이 나오면 제안됩니다.
- PR마다 CI가 실행되므로 통과한 PR만 합칩니다.

## Docker

```bash
# 개발 환경 이미지 (3333번 포트)
docker compose -f docker/development/docker-compose.yml up --build

# 운영 환경 이미지 (3000번 포트, Storybook은 /storybook)
docker compose -f docker/production/docker-compose.yml up --build
```

> 베이스 이미지는 `node:22-alpine`입니다(`.nvmrc`와 같은 Node 22 LTS).
> Dockerfile은 빌드 시 `.env.development` / `.env.production`을 복사하므로, Docker로 빌드하려면 해당 파일을 먼저 만들어야 합니다(데모 모드는 빈 파일이면 됩니다). 컨테이너는 standalone 빌드 결과물을 `node server.js`로 실행합니다.

## Cloudflare Workers 데모

운영 주소는 https://ers-ryushin01.ryushin01.workers.dev/ 입니다. Next.js 앱을 `@opennextjs/cloudflare`(OpenNext)로 Worker `ers-ryushin01`(무료 요금제)에 올리고, 사용자 유형별 접근 제어(`src/middleware.ts`)도 그대로 Worker에서 실행됩니다. 설정은 `wrangler.jsonc`와 `open-next.config.ts`이고, 데모 모드가 기본이라 환경 변수·비밀값은 필요 없습니다.

```bash
# main 병합 때 Deploy 워크플로가 자동으로 돌림. 손으로 올릴 때는 이 Mac에서(먼저 npx wrangler login)
pnpm run deploy        # Storybook 빌드 → OpenNext 빌드 → wrangler deploy
pnpm run build:worker  # 배포 없이 빌드만(.open-next/)
```

- `main`에 푸시(병합)되면 `.github/workflows/deploy.yml`이 배포합니다. 저장소 시크릿 `CLOUDFLARE_API_TOKEN`(Workers 편집 권한)·`CLOUDFLARE_ACCOUNT_ID`를 쓰고, 없으면 경고와 실행 요약("배포하지 않음")을 남기고 건너뜁니다. 다시 올리려면 Actions에서 Deploy를 `main`으로 수동 실행합니다(다른 브랜치를 고르면 배포 작업이 건너뛰어집니다).
- 무료 요금제 한도: 하루 10만 요청, 요청당 CPU 10ms, 메모리 128MB. 넘으면 오류(1102 등)로 실패하며 자동 과금은 없습니다.
- 옛 운영(Vercel 프로젝트 `ers`)은 팀 일시 중지로 2026-12-06에 이쪽으로 옮겼습니다.

### Vercel로 되돌리는 방법(2027-01-05 이후)

Vercel 팀의 일시 중지가 풀리면(2027-01-05 예정) 다시 Vercel로 돌릴 수 있습니다. 앱 코드는 두 곳에서 같게 동작하므로 배포 설정만 바꾸면 됩니다.

1. 마지막 Vercel 판은 태그 `v2.8.8`입니다(`vercel.json`은 이 태그에 있음: `main`만 배포, PR 미리보기 끔).
2. 새 브랜치에서 `git checkout v2.8.8 -- vercel.json`으로 `vercel.json`을 되살리고, Vercel 프로젝트 `ers`가 GitHub 저장소에 연결되어 있는지 확인합니다. 환경 변수는 필요 없습니다.
3. `NEXT_PUBLIC_SITE_URL`의 기본값(`src/constants/metadata.ts`)과 이 문서·README·RUNBOOK의 주소를 `https://ers-ryushin01.vercel.app`로 바꿉니다(테스트의 기대값 포함).
4. PR로 병합하면 Vercel이 자동 배포합니다. Cloudflare Worker `ers-ryushin01`은 필요 없으면 `npx wrangler delete --name ers-ryushin01`로 지우고, `@opennextjs/cloudflare`·`wrangler`·`wrangler.jsonc`·`open-next.config.ts`·`build:worker`·`deploy` 스크립트도 함께 정리합니다.
