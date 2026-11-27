import { AxiosAdapter, InternalAxiosRequestConfig } from "axios";
import { afterEach, describe, expect, it } from "vitest";

import { axiosAssetInstance } from "@services";
import { AUTH_STORAGE_KEY } from "@stores";

import { getImageBlob } from "./file";

/*
 * 이미지 주소를 Blob으로 받는 getImageBlob을 확인합니다.
 * 배정 상세에서 등록한 이미지(data:·blob:·외부 주소)를 다시 받아 업로드 파일로 만들 때 씁니다.
 */

const originalAdapter = axiosAssetInstance.defaults.adapter;

afterEach(() => {
  axiosAssetInstance.defaults.adapter = originalAdapter;
  sessionStorage.clear();
});

describe("getImageBlob", () => {
  it("data: 주소의 이미지를 같은 내용·형식의 Blob으로 돌려준다 (데모 모드에서도 목업 어댑터를 거치지 않음)", async () => {
    const { data } = await getImageBlob("data:image/png;base64,iVBORw0KGgo=");

    expect(data).toBeInstanceOf(Blob);
    expect(data.type).toBe("image/png");
    expect(data.size).toBe(8);
  });

  it("로그인 상태여도 외부 이미지 주소에 인증 토큰을 붙이지 않고 주소를 그대로 요청한다", async () => {
    sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ accessToken: "secret-token" }));
    const requests: InternalAxiosRequestConfig[] = [];
    const recordAdapter: AxiosAdapter = async (config) => {
      requests.push(config);
      return { data: new Blob(["x"]), status: 200, statusText: "OK", headers: {}, config };
    };
    axiosAssetInstance.defaults.adapter = recordAdapter;

    const src = "https://images.example.com/docs/a.jpg?v=1";
    await getImageBlob(src);

    expect(requests).toHaveLength(1);
    const [config] = requests;
    expect(config.url).toBe(src);
    expect(config.baseURL).toBeUndefined();
    expect(config.responseType).toBe("blob");
    expect(config.headers.Authorization).toBeUndefined();
  });
});
