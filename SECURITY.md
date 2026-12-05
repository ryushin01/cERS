# 보안 정책

cERS는 백엔드 없이 목업 API로 동작하는 포트폴리오 프로젝트의 프론트엔드입니다. 실제 고객 데이터와 비밀값은 저장소와 데모에 없습니다.

## 지원 버전

가장 최신 릴리스(`main`)만 보안 수정을 받습니다.

## 취약점 제보

저장소 Security 탭 → Report a vulnerability(비공개 제보)로 알려 주세요. 공개 이슈에 취약점 내용을 쓰지 마세요. 다음 내용을 적어 주면 확인이 빠릅니다.

- 문제가 나타나는 주소(화면 경로)와 재현 순서
- 예상되는 영향 범위

## 이 프로젝트의 보안 기준

- 비밀값: `NEXT_PUBLIC_*`은 클라이언트 번들에 들어가므로 비밀값을 넣지 않습니다. `.env`, `.env.*local`, `.env.development`, `.env.production`은 `.gitignore`에 있어 커밋하지 않습니다.
- 데모 모드: 기본으로 켜져 있어(`NEXT_PUBLIC_DEMO_MODE`가 `false`가 아닐 때) 실제 API 주소나 키 없이 목업 어댑터(`src/mocks/adapter.ts`)가 응답합니다. 목업 데이터에는 가상 값만 씁니다.
- 접근 제어: `src/middleware.ts`가 쿠키 `membGbCd`(00 금융기관, 20 관리자)로 사용자 유형별 경로를 나눕니다. 이 쿠키는 화면 이동용이며, 실제 인가는 백엔드가 `Authorization: Bearer` 토큰으로 판단해야 합니다.
- 로그인 정보: `sessionStorage`의 `auth` 키(jotai `atomWithStorage`)에 저장되어 탭을 닫으면 사라집니다. 값이 손상되면 빈 토큰으로 요청해 로그아웃 상태로 처리합니다.
- 인증 오류: HTTP 401이면 `Provider`가 쿠키를 지우고 로그인 화면으로 보냅니다.
- 외부 이미지: `axiosAssetInstance`는 인증 인터셉터가 없어 외부 이미지 주소에 토큰이 실리지 않습니다.
- CSV 내보내기: `=`·`+`·`-`·`@`·탭·CR·LF로 시작하는 값 앞에 `'`를 붙여 수식 주입을 막습니다.
- HTML 직접 삽입(`dangerouslySetInnerHTML`)은 쓰지 않습니다.
- 의존성: Dependabot이 같은 메이저 안의 패치·마이너만 제안하고(출시 14일 지난 버전만), 보안 경고는 `pnpm-workspace.yaml`의 `overrides`로 고쳐진 하위 버전을 강제합니다. 설정은 `docs/ci-docker.md`에 있습니다.
- 기능 제한: 새 외부 스크립트·CDN을 쓰지 않습니다(오프라인 E2E `e2e/offline.spec.ts`가 localhost 밖 요청을 막고 확인).
