# 배포

## 어디에 어떻게 배포되나

| 항목 | 내용 |
| :--- | :--- |
| 배포처 | Cloudflare Workers(무료 요금제), Worker `ers-ryushin01` |
| 배포 방법 | `main`에 병합하면 `.github/workflows/deploy.yml`이 자동 배포(문서만 바뀐 병합도 배포함) |
| 운영 주소 | https://ers-ryushin01.ryushin01.workers.dev/ |
| Storybook | https://ers-ryushin01.ryushin01.workers.dev/storybook/index.html |
| 저장소 시크릿(이름만) | `CLOUDFLARE_API_TOKEN`(Workers 편집 권한), `CLOUDFLARE_ACCOUNT_ID` |

Next.js 앱을 `@opennextjs/cloudflare`(OpenNext)로 올리고, 사용자 유형별 접근 제어(`src/middleware.ts`)도 그대로 Worker에서 실행됩니다. 설정은 `wrangler.jsonc`와 `open-next.config.ts`이고, 데모 모드가 기본이라 환경 변수·비밀값은 필요 없습니다. 서버·DB가 없어 되돌릴 데이터도 없습니다.

- 시크릿이 없으면 무엇이 없는지 알리고 실패합니다. GitHub `production` 환경은 `main`에서만 쓸 수 있습니다.
- 무료 요금제 한도: 하루 10만 요청, 요청당 CPU 10ms, 메모리 128MB. 넘으면 오류(1102 등)로 실패하며 자동 과금은 없습니다.
- 옛 운영(Vercel 프로젝트 `ers`)은 팀 일시 중지로 2026-12-06에 이쪽으로 옮겼습니다.
- Docker 이미지로 운영하는 방법은 [CI · Docker](ci-docker.md#docker)에 있습니다.

## 다시 배포하기

```bash
gh workflow run deploy.yml --ref main   # main을 다시 배포(다른 브랜치를 고르면 건너뜀)

# 이 Mac에서 손으로 올릴 때(먼저 npx wrangler login)
pnpm run deploy        # Storybook 빌드 → OpenNext 빌드 → wrangler deploy
pnpm run build:worker  # 배포 없이 빌드만(.open-next/)
```

## 되돌리는 방법

운영이 깨졌으면 원인을 고치기 전에 먼저 되돌립니다. 1~2번은 바로 되돌리는 임시 조치이고, 3번까지 해야 다음 병합 때 문제 코드가 다시 올라가지 않습니다.

1. 배포 목록에서 문제가 생기기 전 버전의 ID를 찾습니다. 목록은 오래된 것부터 나오며 맨 아래가 지금 배포입니다.

   ```bash
   npx wrangler deployments list --name ers-ryushin01
   gh run list -w deploy.yml -L 10          # 배포 시각과 커밋을 맞춰 봄
   ```

2. 그 버전으로 되돌립니다. Cloudflare 대시보드에서는 Workers & Pages → `ers-ryushin01` → Deployments에서 그 버전의 Rollback을 누릅니다. ID를 빼면 바로 앞 버전으로 가는데, 문서만 바뀐 병합도 배포되므로 바로 앞 버전에 같은 문제가 있을 수 있습니다.

   ```bash
   npx wrangler rollback <버전 ID> --name ers-ryushin01 --message "<까닭>"
   ```

3. 문제 PR을 되돌리는 PR을 병합합니다(`main`에 직접 푸시하지 않음). 병합하면 Deploy가 다시 배포합니다.

   ```bash
   git fetch origin && git switch -c fix/revert-<PR 번호> origin/main
   git revert -m 1 --no-commit <병합 커밋>      # squash로 병합한 커밋이면 -m 1을 뺌
   git commit -m "fix: <무엇>을 되돌림"
   git push -u origin fix/revert-<PR 번호>
   gh pr create --fill && gh pr checks --watch
   gh pr merge --merge
   ```

`wrangler rollback`은 이 Worker에서 아직 실제로 써 본 적이 없습니다.

### 되돌린 뒤 확인

- 운영 주소와 Storybook이 200인지(명령은 [운영 매뉴얼](RUNBOOK.md#배포-직후-확인))
- 로그인 화면에서 사용자 유형을 고르고 **로그인**해 문제였던 화면이 정상인지
- `deployments list`의 맨 아래 버전이 고른 버전 ID인지. PR로 되돌렸으면 `gh run list -w deploy.yml -L 3`에서 그 커밋의 배포가 성공했는지

## Vercel로 옮기는 방법(2027-01-05 이후)

Vercel 팀의 일시 중지가 풀리면(2027-01-05 예정) 다시 Vercel로 돌릴 수 있습니다. 앱 코드는 두 곳에서 같게 동작하므로 배포 설정만 바꾸면 됩니다.

1. 마지막 Vercel 판은 태그 `v2.8.8`입니다(`vercel.json`은 이 태그에 있음: `main`만 배포, PR 미리보기 끔).
2. 새 브랜치에서 `git checkout v2.8.8 -- vercel.json`으로 `vercel.json`을 되살리고, Vercel 프로젝트 `ers`가 GitHub 저장소에 연결되어 있는지 확인합니다. 환경 변수는 필요 없습니다.
3. `NEXT_PUBLIC_SITE_URL`의 기본값(`src/constants/metadata.ts`)과 이 문서·README·RUNBOOK의 주소를 `https://ers-ryushin01.vercel.app`로 바꿉니다(테스트의 기대값 포함).
4. PR로 병합하면 Vercel이 자동 배포합니다. Cloudflare Worker `ers-ryushin01`은 필요 없으면 `npx wrangler delete --name ers-ryushin01`로 지우고, `@opennextjs/cloudflare`·`wrangler`·`wrangler.jsonc`·`open-next.config.ts`·`build:worker`·`deploy` 스크립트도 함께 정리합니다.
