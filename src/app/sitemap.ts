import { SITE_URL } from "@constants/metadata";
import { LOGIN_PATH } from "@constants/path";

import type { MetadataRoute } from "next";

/* 로그인 없이 볼 수 있는 공개 화면만 넣습니다. 업무 화면(/financial, /admin, /lawyer)은 로그인이 필요해 제외합니다. */
const PUBLIC_PATHS = [LOGIN_PATH];

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PATHS.map((path) => ({
    url: new URL(path, SITE_URL).toString(),
    changeFrequency: "monthly",
    priority: 1,
  }));
}
