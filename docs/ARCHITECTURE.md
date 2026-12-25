# 아키텍처

cERS는 Next.js 15(App Router) 기반 프론트엔드입니다. 백엔드는 이 저장소 밖에 있고, 데모 모드(기본값)에서는 목업 어댑터가 API를 대신합니다. 구조 결정의 배경은 `docs/adr/`에 있습니다.

## 화면 구성

`src/app` 아래에 사용자 유형별 경로가 있습니다.

| 경로 | 사용자 | 비고 |
| :--- | :--- | :--- |
| `/` | 공통 | 로그인 화면, 쿠키 `membGbCd`가 있으면 `next.config.ts`의 redirects가 유형별 첫 화면으로 보냄 |
| `/financial` | 금융기관(`membGbCd` 00) | `home`, `request-list`, `status-inquiry` |
| `/admin` | 관리자(`membGbCd` 20) | `assign`, `registration`, `statistics`, `audit`, `notice`, `member` |
| `/lawyer` | 법무대리인 | 미구현 |
| `/storybook` | 공통 | `public/storybook` 정적 빌드로 이동(redirects) |

`src/middleware.ts`는 로그인하지 않았거나 다른 유형의 경로에 들어오면 로그인 화면이나 해당 유형의 첫 화면으로 보냅니다. 정적 파일과 Storybook은 통과시키되, 권한 경로 아래는 점이 있어도 정적 파일로 보지 않습니다.

## 폴더

FSD가 아니라 역할별 폴더입니다(그대로 유지).

| 폴더 | 역할 |
| :--- | :--- |
| `src/app` | 라우트, 오류 화면(`error.tsx`, `global-error.tsx`, `not-found.tsx`), `robots.ts`, `sitemap.ts` |
| `src/components` | 화면별·공통 컴포넌트, 옆에 `*.stories.tsx`와 `*.test.tsx` |
| `src/services` | 공통 axios 인스턴스(`index.ts`)와 API 호출 함수 |
| `src/stores` | jotai 전역 상태(`authStore`, `toastStore`) |
| `src/mocks` | 데모용 목업 데이터(`data.ts`)와 axios 어댑터(`adapter.ts`) |
| `src/hooks`, `src/utils`, `src/constants`, `src/types`, `src/styles` | 훅, 유틸, 상수·환경 변수, 타입, 전역·컴포넌트 CSS |

## 데이터 흐름

1. 화면은 TanStack Query(`useQuery`, `useMutation`)로 `src/services`의 함수를 부릅니다.
2. 서비스 함수는 `axiosBasicInstance`(`src/services/index.ts`)로 요청합니다. 요청 인터셉터가 `sessionStorage`의 토큰을 `Authorization: Bearer`로 붙입니다. 화면에 이미 있는 이미지 주소(data:·blob:·외부 주소)는 토큰·목업 어댑터를 붙이지 않은 `axiosAssetInstance`로 받습니다.
3. 데모 모드면 어댑터가 `src/mocks`의 데이터로 응답하고, 아니면 `NEXT_PUBLIC_APP_URI` 서버로 갑니다.
4. 관리자 배정 API(`services/adminAssign.ts`)는 요청마다 `baseURL`을 `NEXT_PUBLIC_ADMIN_URI`로 바꿉니다.
5. HTTP 오류는 `ApiError`(메시지 `[ERR-상태코드] …`)로 바뀌어 reject되고, `Provider`의 QueryCache·MutationCache `onError`가 토스트로 보여 줍니다. 401이면 쿠키를 지우고 로그인 화면으로 이동합니다.
6. 업무 실패(HTTP 200 + `code`가 `"00"`이 아님)는 각 화면이 `msg`로 처리합니다.

## 상태 관리

- 서버 상태: TanStack Query(`refetchOnWindowFocus`·`refetchOnMount`·`refetchOnReconnect` 켬, `retry: false`). 전역 스토어에 복제하지 않습니다.
- 클라이언트 전역 상태: jotai. 로그인 정보는 `sessionStorage`에 저장되는 `authAtom`, 토스트는 `toastState`.
- 화면 크기별 분기는 `useResponsive`, 대화상자 초점은 `useDialog` 훅으로 모읍니다.

## 렌더링

페이지(`page.tsx`)는 서버 컴포넌트로 `metadata`를 선언하고 레이아웃(`CommonLayout`, `Footer`)과 화면 본문(`Main` 등)을 조립합니다. 상호작용이 있는 본문과 `Provider`는 클라이언트 컴포넌트입니다. 프로덕션은 `output: "standalone"`으로 빌드해 Docker에서 `node server.js`로 실행하고, Cloudflare Workers 데모는 같은 소스를 OpenNext로 빌드해 올립니다. 배포는 `docs/DEPLOYMENT.md`, 검사는 `docs/ci-docker.md`에 있습니다.

## 오프라인

외부 요청 없이 모든 화면이 떠야 합니다. 글꼴은 `pretendard` 패키지, 주소검색은 스크립트를 못 불러오면 예시 주소로 대신합니다(`docs/demo-mode.md`).
