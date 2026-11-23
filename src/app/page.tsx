import { LoginLayout } from "@components/layout";
import LoginSection from "@components/login/LoginSection";
import { LOGIN_METADATA, TITLE } from "@constants/metadata";

import type { Metadata } from "next";

import "@styles/login.css";

export const metadata: Metadata = {
  // 같은 경로의 루트 레이아웃 title.template은 이 페이지에 적용되지 않아 직접 붙입니다.
  title: `${LOGIN_METADATA.TITLE} - ${TITLE}`,
  description: LOGIN_METADATA.DESCRIPTION,
};

export default function Login() {
  return (
    <LoginLayout>
      <LoginSection />
    </LoginLayout>
  );
}
