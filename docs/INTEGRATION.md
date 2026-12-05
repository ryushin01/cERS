# 연동 가이드

cERS가 연동하는 대상은 외부 백엔드 API와 주소검색 스크립트입니다. 백엔드는 이 저장소 밖에 있고, 데모 모드(기본)에서는 목업 어댑터가 응답합니다.

## 백엔드 API

- 공통 axios 인스턴스: `src/services/index.ts`의 `axiosBasicInstance`(`baseURL`은 `NEXT_PUBLIC_APP_URI`, `withCredentials: true`).
- 서버가 둘로 나뉩니다. 금융기관·공통은 `NEXT_PUBLIC_APP_URI`, 관리자 API는 `NEXT_PUBLIC_ADMIN_URI`, 그 밖의 외부 API는 `NEXT_PUBLIC_API_URI`입니다(`src/constants/env.ts`).
- 응답 형식은 `{ code: "00", msg, data }`입니다. `code`가 `"00"`이 아니면 업무 실패이고 `msg`가 사용자 문구입니다.
- 날짜는 요청 `YYYYMMDD`, 응답 `YYYY-MM-DD`(일시는 `YYYY-MM-DD HH:mm:ss`).
- 추가 기능 API(일괄 배정, 감사 기록, 통계, 목록 내보내기)의 요청·응답 계약은 `docs/backend-api.md`에 있습니다. 실제 서버도 같은 계약으로 만들어야 화면이 그대로 동작합니다.

## 인증

- 로그인하면 응답의 `accessToken`이 `sessionStorage`의 `auth` 키(`authAtom`)에 저장됩니다.
- 요청 인터셉터가 토큰이 있으면 `Authorization: Bearer <토큰>`을 붙이고, 없으면 헤더를 지웁니다. 저장된 값이 손상되면 빈 토큰으로 보냅니다.
- 사용자 유형은 쿠키 `membGbCd`(00 금융기관, 20 관리자)로도 보관하며 `src/middleware.ts`와 `next.config.ts`의 redirects가 경로 이동에 씁니다.
- 토큰 갱신(리프레시) 흐름은 구현하지 않았습니다. 인증이 만료되면 401 처리로 로그인 화면에 돌아갑니다.

## 오류 처리

응답 인터셉터가 HTTP 오류를 `ApiError`(메시지 `[ERR-상태코드] …`)로 바꾸고, `Provider`가 토스트로 보여 줍니다.

| 상태 | 사용자 문구 | 추가 동작 |
| :--- | :--- | :--- |
| 400 | 서버가 준 `msg`(없으면 기본 문구) | - |
| 401 | 미인증 사용자입니다. 로그인 화면으로 이동합니다. | 쿠키 `membGbCd` 삭제 후 `/`로 이동 |
| 403 | 접근 권한이 없습니다. | - |
| 404 | API를 찾을 수 없습니다. | - |
| 406 | HTTP headers의 content-type이 올바르지 않습니다. | - |
| 408 | 요청 응답시간이 지연되고 있습니다. | - |
| 429 | 너무 많은 서버 요청이 발생하고 있습니다. | - |
| 500 및 그 밖 | 서버 통신 중 장애가 발생하였습니다. | - |
| 응답 없음 | 네트워크 통신 장애가 발생하였습니다. 잠시 후 다시 시도하세요. | - |

화면에 이미 있는 이미지 주소(`data:`·`blob:`·외부 주소)는 `axiosAssetInstance`로 받습니다. `baseURL`·인증 인터셉터·목업 어댑터가 없어 외부 주소에 토큰이 실리지 않습니다.

## 데모 모드

`NEXT_PUBLIC_DEMO_MODE`가 `false`가 아니면 `axiosBasicInstance`의 adapter를 `src/mocks/adapter.ts`로 바꿉니다. 목업이 없는 API는 404로 응답해 위 오류 처리 흐름을 그대로 탑니다. 자세한 내용은 `docs/demo-mode.md`.

## 외부 스크립트

- 주소검색: `react-daum-postcode`(다음 우편번호, `t1.daumcdn.net`). 불러오지 못하거나 8초 안에 준비되지 않으면 예시 주소 목록으로 대신합니다.
- 글꼴은 CDN이 아니라 `pretendard` 패키지를 씁니다. 외부 스크립트·CDN을 새로 추가하지 않습니다(`e2e/offline.spec.ts`가 검증).
