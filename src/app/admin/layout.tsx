import { ADMIN_TITLE_TEMPLATE } from "@constants/metadata";

import type { Metadata } from "next";
import type { ReactNode } from "react";

/* 로그인 뒤 어드민 화면은 검색 결과에 나오지 않게 하고, 제목 끝에 "어드민"을 붙입니다. */
export const metadata: Metadata = {
  title: { default: "어드민", template: ADMIN_TITLE_TEMPLATE },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: Readonly<{ children: ReactNode }>) {
  return children;
}
