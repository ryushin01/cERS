import type { Metadata } from "next";
import type { ReactNode } from "react";

/* 법무대리인 화면은 미구현이며 로그인 뒤 화면이므로 검색 결과에 나오지 않게 합니다. */
export const metadata: Metadata = {
  title: "법무대리인",
  robots: { index: false, follow: false },
};

export default function LawyerLayout({ children }: Readonly<{ children: ReactNode }>) {
  return children;
}
