import { AxiosAdapter, AxiosError, InternalAxiosRequestConfig } from "axios";
import { afterEach, describe, expect, it } from "vitest";

import { ApiError, axiosBasicInstance } from "@services";
import { AUTH_STORAGE_KEY } from "@stores";

import { patchChangePassword } from "./changePassword";
import { getProfileData, getSearchAdminRgstData, getSearchBankRgstData } from "./home";
import { postLoginData, postLogout } from "./login";

/*
 * 공통 axios 인스턴스의 인터셉터를 확인합니다.
 * - 요청: 로그인 정보의 토큰을 Authorization 헤더로 붙이고, 로그아웃 상태면 붙이지 않음
 * - 응답: HTTP 오류를 화면 토스트에 그대로 보이는 ApiError("[ERR-상태] 안내 문구")로 바꿈
 * 어댑터를 바꿔 실제 네트워크 없이 서버 응답을 흉내 냅니다.
 */

const originalAdapter = axiosBasicInstance.defaults.adapter;

afterEach(() => {
  axiosBasicInstance.defaults.adapter = originalAdapter;
  sessionStorage.clear();
});

/** 요청 설정을 기록하고 정상 응답을 돌려주는 어댑터 */
function recordRequests() {
  const requests: InternalAxiosRequestConfig[] = [];
  const adapter: AxiosAdapter = async (config) => {
    requests.push(config);
    return { data: { code: "00", data: "ok" }, status: 200, statusText: "OK", headers: {}, config };
  };
  axiosBasicInstance.defaults.adapter = adapter;
  return requests;
}

/** 지정한 HTTP 상태로 실패하는 서버를 흉내 내는 어댑터 */
function failWith(status: number, data?: unknown) {
  const adapter: AxiosAdapter = async (config) => {
    throw new AxiosError("Request failed", "ERR_BAD_RESPONSE", config, null, {
      data,
      status,
      statusText: "",
      headers: {},
      config,
    });
  };
  axiosBasicInstance.defaults.adapter = adapter;
}

describe("요청 인터셉터: 인증 헤더", () => {
  it("로그인 상태면 토큰을 Bearer 헤더로 붙인다", async () => {
    sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ accessToken: "token-1" }));
    const requests = recordRequests();

    await getProfileData();

    expect(requests[0].headers.Authorization).toBe("Bearer token-1");
  });

  it("로그아웃 상태면 화면 코드가 넣은 Authorization 헤더도 지운다", async () => {
    const requests = recordRequests();

    await axiosBasicInstance.get("/api/test", { headers: { Authorization: "Bearer stale" } });

    expect(requests[0].headers.Authorization).toBeUndefined();
  });

  it("저장된 로그인 정보가 깨져 있으면 토큰 없이 요청한다", async () => {
    sessionStorage.setItem(AUTH_STORAGE_KEY, "{not json");
    const requests = recordRequests();

    await getProfileData();

    expect(requests[0].headers.Authorization).toBeUndefined();
  });
});

describe("응답 인터셉터: 오류 안내 문구", () => {
  it.each([
    [401, "미인증 사용자입니다.\n로그인 화면으로 이동합니다."],
    [403, "접근 권한이 없습니다."],
    [404, "API를 찾을 수 없습니다."],
    [406, "HTTP headers의 content-type이 올바르지 않습니다."],
    [408, "요청 응답시간이 지연되고 있습니다."],
    [429, "너무 많은 서버 요청이 발생하고 있습니다."],
    [500, "서버 통신 중 장애가 발생하였습니다."],
    // 목록에 없는 상태 코드는 기본 문구
    [502, "서버 통신 중 장애가 발생하였습니다."],
  ])("HTTP %i → [ERR-%i] 안내 문구", async (status, message) => {
    failWith(status);

    const error = await getProfileData().catch((reason: unknown) => reason);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status, message: `[ERR-${status}] ${message}` });
  });

  it("HTTP 400은 서버가 내려준 msg를 보여 주고, 없으면 기본 문구를 보여 준다", async () => {
    failWith(400, { msg: "비밀번호가 일치하지 않습니다." });
    await expect(postLoginData({ id: "a", pwd: "b", membGbCd: "10" })).rejects.toThrow(
      "[ERR-400] 비밀번호가 일치하지 않습니다.",
    );

    failWith(400);
    await expect(postLoginData({ id: "a", pwd: "b", membGbCd: "10" })).rejects.toThrow(
      "[ERR-400] 서버 통신 중 장애가 발생하였습니다.",
    );
  });

  it("응답이 없는 네트워크 오류는 바꾸지 않고 그대로 넘긴다", async () => {
    const networkError = new AxiosError("Network Error", "ERR_NETWORK");
    const adapter: AxiosAdapter = async () => {
      throw networkError;
    };
    axiosBasicInstance.defaults.adapter = adapter;

    await expect(postLogout()).rejects.toBe(networkError);
  });
});

describe("인증·조회 요청", () => {
  it("로그인·로그아웃·비밀번호 변경은 정해진 메서드와 경로로 본문을 보낸다", async () => {
    const requests = recordRequests();
    const form = { membNo: "M1", pwd: "old", newPwd: "new", reNewPwd: "new" };

    await postLoginData({ id: "demo", pwd: "pw", membGbCd: "10" });
    await postLogout();
    await patchChangePassword(form);

    expect(requests.map(({ method, url }) => `${method} ${url}`)).toEqual([
      "post /api/auth/login",
      "post /api/auth/logout",
      "patch /api/auth/password/change",
    ]);
    expect(JSON.parse(String(requests[0].data))).toEqual({
      id: "demo",
      pwd: "pw",
      membGbCd: "10",
    });
    expect(JSON.parse(String(requests[2].data))).toEqual(form);
  });

  it("의뢰번호 조회는 응답 본문(data)만 돌려주고, 번호를 rqstno 쿼리로 보낸다", async () => {
    const requests = recordRequests();

    await expect(getSearchBankRgstData("DEMO-1")).resolves.toEqual({ code: "00", data: "ok" });
    await expect(getSearchAdminRgstData("DEMO-2")).resolves.toEqual({ code: "00", data: "ok" });

    expect(requests.map(({ params }) => params)).toEqual([
      { rqstno: "DEMO-1" },
      { rqstno: "DEMO-2" },
    ]);
  });
});
