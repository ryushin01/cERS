# 운영 매뉴얼

운영은 Cloudflare Workers 데모(`https://ers-ryushin01.ryushin01.workers.dev/`)와 Docker 이미지(standalone) 두 가지입니다. 백엔드가 없는 목업 데모라 장애의 대부분은 배포·빌드 문제입니다.

## 확인할 곳

| 대상 | 위치 |
| :--- | :--- |
| 운영 데모 | `https://ers-ryushin01.ryushin01.workers.dev/` (로그인 화면에서 사용자 유형을 고르고 **로그인**) |
| Storybook | `https://ers-ryushin01.ryushin01.workers.dev/storybook/index.html` |
| 배포 | Cloudflare Worker `ers-ryushin01` (병합하면 Deploy 워크플로가 `pnpm run deploy`, 설정은 `wrangler.jsonc`). 실행 결과는 `gh run list -w deploy.yml`, "시크릿 확인"에서 실패했으면 오류에 적힌 시크릿이 없는 것 |
| CI | GitHub Actions `ci.yml` (`gh run list`) |

## 장애 등급

| 등급 | 정의 | 예시 |
| :--- | :--- | :--- |
| SEV-1 | 데모가 열리지 않거나 로그인 후 모든 화면이 오류 | 빌드 산출물 오류, 배포 실패로 빈 화면 |
| SEV-2 | 일부 화면·기능 오류 | 특정 화면 오류 경계 표시, 내보내기 실패 |
| SEV-3 | 사소한 표시 문제 | 특정 폭에서 레이아웃 어긋남 |

## 배포 직후 확인

```bash
curl -s -o /dev/null -w "%{http_code}\n" https://ers-ryushin01.ryushin01.workers.dev/
curl -sL -o /dev/null -w "%{http_code}\n" https://ers-ryushin01.ryushin01.workers.dev/storybook/index.html
```

둘 다 200이어야 합니다. 배포가 병합 커밋 기준인지는 `npx wrangler deployments list --name ers-ryushin01`로 확인합니다.

## 롤백

1. 정상 버전으로 되돌립니다: `npx wrangler rollback <버전 ID> --name ers-ryushin01`(가장 빠름). 버전 고르기와 확인할 것은 [배포 문서](DEPLOYMENT.md#되돌리는-방법)에 있습니다.
2. 소스는 문제의 PR을 되돌리는 PR로 고칩니다(`main`에 직접 푸시하지 않음). 되돌릴 때는 `git revert -m 1 <병합 커밋>`으로 브랜치를 만들어 PR로 올립니다.
3. Docker로 운영 중이면 직전 태그로 이미지를 다시 빌드합니다(`docs/ci-docker.md`).

## 자주 겪는 문제

| 증상 | 원인과 조치 |
| :--- | :--- |
| 로그인 화면으로 계속 돌아감 | 쿠키 `membGbCd`와 `sessionStorage`의 `auth`가 맞지 않음. 탭을 닫았다 열거나 로그인 화면에서 다시 로그인. 401 응답이면 `Provider`가 쿠키를 지우고 로그인 화면으로 보냅니다. |
| 데모 데이터가 바뀌지 않음/초기화됨 | 변경은 `sessionStorage`에만 남아 탭을 닫으면 초기 데이터로 돌아가는 것이 정상입니다(`docs/demo-mode.md`). |
| 실제 API 모드에서 요청 실패 | `NEXT_PUBLIC_DEMO_MODE=false`일 때 `NEXT_PUBLIC_APP_URI`·`NEXT_PUBLIC_ADMIN_URI`·`NEXT_PUBLIC_API_URI`가 맞는지 확인. 값은 빌드 때 번들에 들어가므로 바꾸면 다시 빌드해야 합니다. |
| 로컬 빌드·E2E가 이상함 | 개발 서버와 빌드·E2E가 같은 `.next`를 쓰므로 개발 서버를 끄고 실행. E2E 포트(기본 4100)가 겹치면 `E2E_PORT`. |
| 시각 회귀 실패 | 화면을 의도해서 바꿨다면 `pnpm build` 후 `pnpm test:visual:update`로 기준 이미지를 다시 만들어 함께 커밋(Docker 필요). |
| 주소검색 모달이 예시 주소만 보임 | 다음 우편번호 스크립트를 8초 안에 못 불러오면 예시 주소로 대신하는 오프라인 동작입니다. |
| Docker 빌드 실패 | `.env.development`·`.env.production`을 복사하므로 파일이 있어야 합니다(데모 모드는 빈 파일). |

## 사후 분석

SEV-1·2는 복구 뒤 원인과 재발 방지 조치(테스트·검사 추가)를 PR 본문이나 `CHANGELOG.md`에 남깁니다.
