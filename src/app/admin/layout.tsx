import { ADMIN_TITLE_TEMPLATE } from "@constants/metadata";

import type { Metadata } from "next";
import type { ReactNode } from "react";

/* 어드민 글꼴(영문 Noto Sans, 한글 Asta Sans)은 패키지에서 함께 빌드합니다 */
import "@fontsource-variable/asta-sans/wght.css";
import "@styles/admin-font.css";

/* 로그인 뒤 어드민 화면은 검색 결과에 나오지 않게 하고, 제목 끝에 "어드민"을 붙입니다. */
export const metadata: Metadata = {
  title: { default: "어드민", template: ADMIN_TITLE_TEMPLATE },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <div className="admin-font">{children}</div>;
}
