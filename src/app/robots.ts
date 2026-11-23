import { SITE_URL } from "@constants/metadata";
import { AD_PATH, FI_PATH, LA_PATH } from "@constants/path";

import type { MetadataRoute } from "next";

/* 공개 화면(로그인)만 허용하고 로그인 뒤 업무 화면·API는 막습니다. */
const DISALLOW_PATHS = [FI_PATH, AD_PATH, LA_PATH, "/api/"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: DISALLOW_PATHS },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
