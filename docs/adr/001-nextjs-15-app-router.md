# ADR-001: Next.js 15(App Router)를 유지하고 16으로 올리지 않음

- **상태:** 승인됨
- **작성일:** 2026-11-13

## 배경

프론트엔드는 Next.js App Router, React 19, TanStack Query, jotai, Tailwind CSS 3, Storybook으로 구성되어 있습니다. v2.1.0(2026-11-05)에서 Next.js 16으로 올리고 `middleware`를 `proxy`로 바꿨습니다. 사용자 유형별 접근 제어(`src/middleware.ts`)가 이 프로젝트의 핵심 경로 보호입니다.

## 검토한 대안

1. Next.js 16 사용(`proxy.ts`)
2. Next.js 15 계열 유지(`middleware.ts`)

## 결정

v2.2.0(2026-11-13)에서 Next.js 15(현재 15.5.x)로 되돌리고 `proxy`를 다시 `middleware`로 둡니다. `next`와 `eslint-config-next`는 같은 15.x로 맞추고 15 계열 보안 패치만 받습니다(Dependabot도 메이저를 제안하지 않음).

## 결과

- 이유: 레거시 시스템의 버전을 유지하기 위해 되돌렸습니다(`CHANGELOG.md` v2.2.0). ESLint는 `FlatCompat`으로 `eslint-config-next` 15 설정을 읽습니다.
- 제약: 15 계열 보안 패치가 끊기면 업그레이드를 새로 계획해야 합니다. 그때 이 결정을 대체하는 ADR을 추가합니다.
- 구조는 FSD가 아니라 `src/app`, `components`, `hooks`, `services`, `stores` 등 화면별 폴더이며 그대로 유지합니다.
