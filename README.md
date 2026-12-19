# cERS - 전자등기 관리 시스템

[![CI](https://github.com/ryushin01/cERS/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/ryushin01/cERS/actions/workflows/ci.yml)
![version](https://img.shields.io/badge/version-2.9.1-113662)
![Storybook](https://img.shields.io/badge/Storybook-10-FF4785?logo=storybook&logoColor=white)

금융기관·관리자용 부동산 전자등기 관리 웹 애플리케이션의 프론트엔드입니다. **cERS**는 **c**ore **E**lectronic **R**egistration **S**ystem의 줄임말입니다.

**[데모 바로 보기](https://ers-ryushin01.ryushin01.workers.dev/)** · 로그인 화면에서 사용자 유형을 고르고 버튼만 누르면 됩니다.

> **프로젝트 상태:** 진행이 중단된 프로토타입을 정리한 **포트폴리오 프로젝트**입니다. 백엔드 없이 목업 API로 동작하고, 화면의 모든 데이터는 가상 데이터입니다. 고객사 정보·연락처·로고·샘플 문서는 제거하거나 예시 값으로 바꾸었습니다.

## 목차

- [핵심 화면](#핵심-화면)
- [주요 기능](#주요-기능)
- [기술 스택](#기술-스택)
- [시작하기](#시작하기)
- [프로젝트 구조](#프로젝트-구조)
- [문서](#문서)
- [웹 폰트](#웹-폰트)
- [출처](#출처)

## 핵심 화면

화면의 기관, 채무자, 의뢰, 주소는 모두 목업 데이터입니다.

### 금융기관

| 홈 | 의뢰목록 |
|---|---|
| ![오늘 실행·진행중·접수완료 건수 배너와 실시간 등기현황 표](docs/images/financial-home.jpg) | ![미배정, 배정완료, 진행보류, 진행취소 탭과 의뢰 목록](docs/images/financial-request-list.jpg) |

| 등기자료 팝업 | 로그인 |
|---|---|
| ![가상 근저당권 설정계약서 이미지와 기본 정보를 보여 주는 팝업](docs/images/financial-registration-data.jpg) | ![사용자 유형 선택, 로그인 폼, Storybook 바로 가기 버튼](docs/images/login.jpg) |

### 관리자

| 등기관리 | 전자등기 배정 |
|---|---|
| ![진행상태별 탭과 건수, 검색 조건, 등기 목록 표](docs/images/admin-registration.jpg) | ![등기자료 이미지와 배정 정보 입력 표](docs/images/admin-assign-detail.jpg) |

### 모바일과 Storybook

| 모바일 홈 | 모바일 의뢰목록 | Storybook |
|---|---|---|
| <img src="docs/images/mobile-home.jpg" alt="모바일 홈의 건수 카드와 하단 메뉴" width="240"> | <img src="docs/images/mobile-request-list.jpg" alt="모바일 의뢰목록의 탭과 카드형 표" width="240"> | ![컴포넌트 목록과 금융기관 홈 스토리를 보여 주는 Storybook](docs/images/storybook.jpg) |

## 주요 기능

**금융기관**

| 메뉴 | 내용 |
|---|---|
| 홈 | 오늘 실행·진행중·접수완료 통계, 실시간 등기현황, 공지사항 |
| 의뢰목록 | 미배정 / 배정완료 / 진행보류 / 진행취소 탭, 보완필요 사유 팝업, 전자등기 의뢰(파일 업로드)·수정 |
| 현황조회 | 의뢰번호·진행상태·접수번호·채무자·기간 검색, 등기자료·등기접수증 팝업(크게 보기: 확대·회전·쪽 이동), 엑셀(CSV) 내보내기 |
| 공지사항 | 목록, 긴급 공지 표시, 첨부파일 다운로드 |

**관리자**

| 메뉴 | 내용 |
|---|---|
| 배정관리 | 전자등기 신규 등록, 배정(법무대리인 지정)·보완요청·진행취소, 일괄 배정(여러 건에 법무대리인 한 번에), 엑셀(CSV) 내보내기 |
| 등기관리 | 진행상태별 탭과 건수, 기간 검색, 등기관리 상세, 접수정보 등록, 등기접수증 승인·반려, 엑셀(CSV) 내보내기 |
| 통계 | 기간(최근 1주일·1개월·3개월)·단위(일·주·월)별 의뢰·접수완료·접수반려·진행취소 건수, 반려율, 평균 처리 일수, 엑셀(CSV) 내보내기 |
| 감사기록 | 누가 언제 어떤 의뢰의 진행상태를 바꿨는지 최근 순으로 조회(기간·의뢰번호·처리자), 적용한 조건 그대로 엑셀(CSV) 내보내기 |

관리자가 처리한 결과는 금융기관 화면에도 그대로 반영됩니다. 회원관리·공지관리·법무대리인 화면은 미구현입니다.

## 기술 스택

![React, Next.js, Tailwind CSS, JavaScript, TypeScript, pnpm, Docker, Vitest](https://skillicons.dev/icons?i=react,nextjs,tailwind,js,ts,pnpm,docker,vitest)

| 구분 | 사용 기술 |
|---|---|
| 프레임워크 | Next.js 15 (App Router), React 19, TypeScript |
| 상태·데이터 | TanStack Query v5, jotai, axios, js-cookie |
| 스타일·UI | Tailwind CSS 3, antd(파일 업로드), swiper, react-datepicker |
| 품질 | ESLint(import 정렬), Prettier, husky + lint-staged, Vitest + React Testing Library, fast-check, Storybook 스토리 테스트(Vitest 브라우저 모드 + Playwright, axe 접근성 검사), E2E 테스트(Playwright), 시각 회귀(Playwright 스크린샷), Lighthouse CI, size-limit |
| 문서 | Storybook 10 (`@storybook/nextjs-vite`) |
| 배포 | Cloudflare Workers(데모), Docker(standalone), GitHub Actions |

## 시작하기

Node.js 22(`.nvmrc`)와 pnpm 12(12.21.0 고정, `packageManager`)가 필요합니다.

```bash
nvm use
corepack enable pnpm
pnpm install
pnpm run dev    # https://localhost:4000
```

자체 서명 인증서라 보안 경고가 뜨면 **고급 → localhost(으)로 이동**을 선택하세요. 로그인 화면에서 사용자 유형(금융기관·관리자)을 고르고, 아이디·비밀번호 없이 **로그인**을 누르면 됩니다.

| 명령 | 설명 |
|---|---|
| `pnpm run build` | Storybook을 포함한 프로덕션 빌드 |
| `pnpm run storybook` | Storybook 개발 서버 (`http://localhost:6006`) |
| `pnpm run lint` / `typecheck` | ESLint / 타입 검사 |
| `pnpm test` | 단위·통합 테스트 |
| `pnpm run test:storybook` | 모든 스토리 렌더링과 접근성 검사 |
| `pnpm run test:e2e` | 프로덕션 빌드의 실제 화면 검사 (먼저 `build` 필요) |
| `pnpm run test:coverage` | 단위 테스트 커버리지(v8). 로직 계층 80%, 전체는 기준선 아래로 내려가면 실패 |
| `pnpm run test:visual` | 주요 화면 시각 회귀 + axe (Playwright Docker 이미지 안에서 실행, Docker 필요) |
| `pnpm run size` / `lighthouse` | 번들 크기 예산(size-limit) / Lighthouse CI (먼저 `build` 필요) |
| `pnpm check` | CI와 같은 검사를 한 번에 (lint → 서식 → 타입 → 커버리지 → 스토리 → 빌드 → 크기 → E2E → 시각 회귀 → Lighthouse) |

전체 명령과 환경 변수는 [개발 가이드](docs/DEVELOPMENT.md)를 참고하세요.

**오프라인·`.env` 없이 실행:** `.env` 없이 `pnpm install` → `pnpm run dev`, 또는 `pnpm run build` → `pnpm start`만으로 데모 데이터가 나옵니다. 글꼴(Pretendard, 어드민은 Noto Sans·Asta Sans)은 패키지에서 함께 빌드하고, 외부 서비스가 필요한 주소검색(다음 우편번호)은 불러오지 못하면 예시 주소로 대체합니다. 자세한 내용은 [데모 모드 — 오프라인](docs/demo-mode.md#오프라인에서-실행)을 참고하세요.

## 프로젝트 구조

```
.storybook/      Storybook 설정
docker/          개발·운영 Dockerfile
docs/            문서
e2e/             E2E 테스트 (레이아웃·접근성·키보드·업무 흐름·Storybook)
public/          아이콘, 이미지, 로고
src/
├─ app/          라우팅 (금융기관·관리자·법무대리인)
├─ components/   공통·화면 컴포넌트 (옆에 *.stories.tsx, *.test.tsx)
├─ constants/    경로, 코드, 환경 변수
├─ hooks/        공통 훅
├─ mocks/        데모 목업 데이터와 axios 어댑터
├─ services/     API 요청
├─ stores/       전역 상태 (jotai)
├─ styles/       스타일
├─ types/        공용 타입
├─ utils/        유틸리티
└─ middleware.ts 사용자 유형별 접근 제어
```

## 문서

| 문서 | 내용 |
|---|---|
| [개발 가이드](docs/DEVELOPMENT.md) | 전체 구조, 환경 변수, 프론트엔드 기준, import·코드 규칙, 단위·E2E 테스트 |
| [에디터 설정](docs/editor-setup.md) | IntelliJ, VS Code |
| [아키텍처](docs/ARCHITECTURE.md) | 화면 구성, 폴더, 데이터 흐름, 상태 관리 |
| [시퀀스 다이어그램](docs/sequence-diagrams.md) | 로그인과 화면 이동, API 요청 경로(목업 어댑터), 관리자 배정 등록 |
| [디자인 시스템](docs/DESIGN_SYSTEM.md) | 토큰, 공용 컴포넌트, 접근성 기준 |
| [Storybook](docs/storybook.md) | 구성, 스토리 테스트, 배포, 바로 가기 버튼 |
| [백엔드에 필요한 API](docs/backend-api.md) | 일괄 배정·감사기록·통계·내보내기 등 추가 기능이 쓰는 API 계약(요청·응답·서버 규칙) |
| [연동 가이드](docs/INTEGRATION.md) | 백엔드 API·인증·오류 처리, 외부 스크립트 |
| [CI · Docker](docs/ci-docker.md) | GitHub Actions, Dependabot, Docker, Cloudflare Workers 배포 |
| [운영 매뉴얼](docs/RUNBOOK.md) | 배포 확인, 롤백, 자주 겪는 문제 |
| [데모 모드](docs/demo-mode.md) | 목업 API와 데이터 동작 |
| [기술 결정 기록](docs/adr/001-nextjs-15-app-router.md) | Next.js 15 유지 결정 |
| [로드맵](ROADMAP.md) · [보안 정책](SECURITY.md) | 진행 현황, 취약점 제보와 보안 기준 |
| [버전 기록](CHANGELOG.md) | 버전별 변경 내용 |

## 웹 폰트

| 글꼴 | 쓰는 곳 |
|---|---|
| Pretendard | 기본 글꼴(어드민 밖 화면) |
| Noto Sans | 어드민 영문·숫자 |
| Asta Sans | 어드민 한글 |

저작자·라이선스·원본은 아래 출처 표에 있습니다. 글꼴은 패키지에서 함께 빌드해 같은 사이트에서 제공합니다.

## 출처

| 자료 | 저작자 | 사용 허락 | 원본 |
|---|---|---|---|
| Pretendard 글꼴 | 길형진(orioncactus) | SIL OFL 1.1 | [orioncactus/pretendard](https://github.com/orioncactus/pretendard) |
| Noto Sans 글꼴(어드민 영문·숫자) | The Noto Project Authors | SIL OFL 1.1 | [@fontsource-variable/noto-sans](https://fontsource.org/fonts/noto-sans) |
| Asta Sans 글꼴(어드민 한글) | 42dot | SIL OFL 1.1 | [42dot/Asta-Sans](https://github.com/42dot/Asta-Sans) |
