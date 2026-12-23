# 디자인 시스템

디자인 값은 `tailwind.config.ts`의 `theme.extend`와 `src/styles/*.css`, 공용 컴포넌트는 `src/components`에 있고 Storybook(`pnpm storybook`, 운영은 `/storybook`)으로 확인합니다.

## 토큰

| 구분 | 위치 | 내용 |
| :--- | :--- | :--- |
| 색상 | `colors.ers` | `main`(`#113662` 계열 0\~100), `grayscale`(0\~100), `secondary`의 `bluegray`·`yellow`·`red` |
| 레이어(z-index) | `zIndex` | 1 푸터, 10 GNB·모달 배경·카메라 배경, 100 헤더·포털·모달·카메라, 1000 툴팁·토스트, 10000 로딩·스피너 배경 |
| 그림자 | `boxShadow.modal` | 모달 |
| 애니메이션 | `animation` | `drawer`, `top`, `bottom` |
| 공통 클래스 | 플러그인 | `._flex-center` (여러 CSS 파일에서 `@apply`로 쓰므로 플러그인으로 정의) |
| 글꼴 | `pretendard` 패키지(어드민은 영문 Noto Sans + 한글 Asta Sans, `src/styles/admin-font.css`) | CDN 없이 로컬 서브셋 |

색은 `text-ers-grayscale-80`처럼 Tailwind 클래스나 `@apply`로 씁니다. 흰 배경 위 글자는 대비 4.5:1 이상이 되는 값을 씁니다(예: `secondary.yellow.70`).

## 스타일 규칙

- 컴포넌트 클래스는 앞에 밑줄을 붙인 kebab-case(`._responsive-table`)이며 CSS 파일은 `src/styles/<컴포넌트>.css`입니다.
- CSS는 Stylelint(`stylelint-config-standard`, 설정 `.stylelintrc.json`)와 Prettier(들여쓰기 4)로 검사합니다. `pnpm lint`가 둘 다 돌립니다.
- 반응형은 `useResponsive` 훅과 미디어 쿼리를 함께 씁니다. 표는 좁은 화면에서 카드형으로 쌓이며(`responsive-table.css`) 가로 스크롤 영역은 `role="region"`과 `tabIndex={0}`으로 키보드 스크롤을 지원합니다.

## 공용 컴포넌트

| 구분 | 컴포넌트 |
| :--- | :--- |
| 버튼 | `Button`, `ButtonGroup`(하나를 고르는 묶음, `aria-pressed`), `IconButton`(이름 필수) |
| 입력 | `InputField`, `Input`, `Label`, `Select`, `TextArea`, `Checkbox`, `Radio`, `SearchInput`, `CurrencyFormat`, `InputMessage`, `ErrorMessage` |
| 표·목록 | `TableHead`, `TableCell`(`BodyCell`), `InfoTableSection`, `Pagination`, `Badge`, `Accordion` |
| 탐색 | `TabGroup`, `Breadcrumb`, `Gnb`, `Header`, `Footer`, `CommonLayout`, `LoginLayout` |
| 오버레이 | `Modal`(`useDialog`로 초점 관리), `Drawer`, `ToastPopup`, `AccountLayer`, `DocumentViewer` |
| 기타 | `Loading`·`TemporaryLoading`, `SwiperGallery`, `ResponsiveSwiper`, `DatePicker`, `CsvExportButton`, `ImageWithAuth` |

공통 부품을 먼저 쓰고 새로 만들지 않습니다. 사유 입력 모달은 `ProcessReasonModal`, 금액은 `utils/amountUtil`, 중복 제출은 `useSubmitLock`을 씁니다(`AGENTS.md`).

## 비동기 UI 상태

데이터를 불러오는 동안은 `Loading`, 오류는 `error.tsx`·`global-error.tsx`와 토스트, 바뀌는 안내는 `role="status"`로 알립니다.

## 접근성 기준

WCAG 2.2·KWCAG 2.2 기준으로 네이티브 HTML을 우선하고, 역할을 주면 키보드 동작까지 구현합니다. 텍스트 대비 4.5:1, 조작 크기 24×24px 이상, 초점 표시를 지킵니다. 보이는 라벨이 없는 `Select`·`InputField`는 `ariaLabel`을 줍니다. 자동 검사는 `eslint-plugin-jsx-a11y` recommended(`pnpm lint`), Storybook 스토리 axe 검사(`pnpm test:storybook`), Playwright axe E2E입니다.
