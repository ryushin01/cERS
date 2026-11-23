import type { Metadata } from "next";
import type { ReactNode } from "react";

/* 로그인 뒤 업무 화면은 검색 결과에 나오지 않게 합니다. */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function FinancialLayout({ children }: Readonly<{ children: ReactNode }>) {
  return children;
}
