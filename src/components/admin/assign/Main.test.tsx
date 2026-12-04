import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { PROC_STAT_CD } from "@constants/code";
import { getSupplimentListData, patchBulkAssign } from "@services/adminAssign";
import { REGISTRATIONS } from "@/mocks/data";
import { mockDesktopMatchMedia, renderWithProviders } from "@/test/renderWithProviders";

import Main from "./Main";

/* 통합 테스트: 관리자 배정관리의 미배정 건수, 탭, 의뢰번호 검색 */

/* 기본은 실제 요청(목업 API), 실패 응답이 필요한 테스트에서만 한 번 바꿈 */
vi.mock("@services/adminAssign", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@services/adminAssign")>();
  return {
    ...actual,
    getSupplimentListData: vi.fn(actual.getSupplimentListData),
    patchBulkAssign: vi.fn(actual.patchBulkAssign),
  };
});

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  usePathname: () => "/admin/assign",
  useSearchParams: () => new URLSearchParams(),
}));

beforeEach(() => {
  sessionStorage.clear();
  mockDesktopMatchMedia();
  // 일괄 배정 모달을 띄울 포털
  if (!document.getElementById("portal")) {
    const portal = document.createElement("div");
    portal.id = "portal";
    document.body.appendChild(portal);
  }
});

const shownNumbers = () =>
  [...new Set(screen.queryAllByText(/^DEMO-\d+$/).map((el) => el.textContent))].sort();

describe("배정관리", () => {
  it("미배정 건수와 목록을 보여 준다", async () => {
    renderWithProviders(<Main />);

    await waitFor(
      () => expect(screen.getByText(/^미배정 \d+건$/)).not.toHaveTextContent("미배정 0건"),
      {
        timeout: 3000,
      },
    );
    expect(shownNumbers().length).toBeGreaterThan(0);
  });

  it("검색은 검색 버튼을 눌러야 적용되고 입력한 번호만 보여 준다", async () => {
    renderWithProviders(<Main />);
    const target = (await screen.findAllByText(/^DEMO-\d+$/, {}, { timeout: 3000 }))[0]
      .textContent!;
    const before = shownNumbers();

    await userEvent.type(screen.getByPlaceholderText(/의뢰번호/), target);
    expect(shownNumbers()).toEqual(before);

    await userEvent.click(screen.getByRole("button", { name: "검색" }));
    await waitFor(() => expect(shownNumbers()).toEqual([target]), { timeout: 3000 });
  });

  it("탭을 바꾸면 해당 상태의 목록으로 바뀐다", async () => {
    renderWithProviders(<Main />);
    await screen.findAllByText(/^DEMO-\d+$/, {}, { timeout: 3000 });
    const before = shownNumbers();

    await userEvent.click(screen.getByRole("tab", { name: "진행취소" }));

    const cancelled = REGISTRATIONS.filter((item) => item.statCd === PROC_STAT_CD.CANCEL)
      .map((item) => item.rqstNo)
      .sort();
    await waitFor(() => expect(shownNumbers()).toEqual(cancelled), { timeout: 3000 });
    expect(shownNumbers()).not.toEqual(before);
  });

  it("일괄 배정: 여러 건을 골라 법무대리인을 한 번에 지정하면 미배정 목록에서 빠진다", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Main />);
    await screen.findAllByText(/^DEMO-\d+$/, {}, { timeout: 3000 });

    // 고른 건이 없으면 열리지 않음 (버튼은 초점을 받을 수 있게 disabled로 두지 않음)
    const bulkButton = screen.getByRole("button", { name: "일괄 배정" });
    await user.click(bulkButton);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    const [first, second] = shownNumbers() as string[];
    await user.click(screen.getByRole("checkbox", { name: `${first} 선택` }));
    await user.click(screen.getByRole("checkbox", { name: `${second} 선택` }));
    expect(screen.getByText("2건 선택됨")).toHaveAttribute("role", "status");

    await user.click(bulkButton);
    const dialog = await screen.findByRole("dialog", { name: "일괄 배정" });
    expect(within(dialog).getByRole("list", { name: "고른 의뢰번호" })).toHaveTextContent(first);

    // 법무대리인을 고르지 않고 제출: 오류 문구를 연결하고 초점을 옮김
    await user.click(within(dialog).getByRole("button", { name: "2건 배정하기" }));
    const select = within(dialog).getByRole("combobox", { name: /법무대리인/ });
    expect(select).toHaveAttribute("aria-invalid", "true");
    expect(select).toHaveAccessibleDescription("법무대리인을 선택해 주세요.");
    expect(select).toHaveFocus();

    await waitFor(() =>
      expect(within(dialog).getByRole("option", { name: "데모 법무법인" })).toBeInTheDocument(),
    );
    await user.selectOptions(select, "데모 법무법인");
    expect(select).not.toHaveAttribute("aria-invalid");
    await user.click(within(dialog).getByRole("button", { name: "2건 배정하기" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument(), {
      timeout: 3000,
    });
    // 모달을 연 버튼으로 초점이 돌아옴 (고른 건이 비어도 버튼이 비활성이 아님)
    expect(bulkButton).toHaveFocus();
    await waitFor(() => expect(shownNumbers()).not.toContain(first), { timeout: 3000 });
    expect(shownNumbers()).not.toContain(second);
    for (const rqstNo of [first, second]) {
      expect(REGISTRATIONS.find((item) => item.rqstNo === rqstNo)).toMatchObject({
        statCd: PROC_STAT_CD.MATCH,
        lgagMembNm: "데모 법무법인",
      });
    }
  });

  it("일괄 배정: 배정 정보가 빠진 건은 결과에 사유와 배정 화면 링크로 보여 준다", async () => {
    const user = userEvent.setup();
    const target = REGISTRATIONS.find((item) => item.statCd === PROC_STAT_CD.REQUEST)!;
    target.dbtrNm = "";
    renderWithProviders(<Main />);
    await screen.findAllByText(/^DEMO-\d+$/, {}, { timeout: 3000 });

    await user.click(screen.getByRole("checkbox", { name: `${target.rqstNo} 선택` }));
    await user.click(screen.getByRole("button", { name: "일괄 배정" }));
    const dialog = await screen.findByRole("dialog", { name: "일괄 배정" });
    await waitFor(() =>
      expect(within(dialog).getByRole("option", { name: "데모 법무법인" })).toBeInTheDocument(),
    );
    await user.selectOptions(within(dialog).getByRole("combobox"), "데모 법무법인");
    await user.click(within(dialog).getByRole("button", { name: "1건 배정하기" }));

    const alert = await within(dialog).findByRole("alert", {}, { timeout: 3000 });
    expect(alert).toHaveTextContent("0건 배정, 1건은 배정하지 못했습니다.");
    expect(within(dialog).getByText(/배정 정보가 없습니다\(채무자\)/)).toBeInTheDocument();
    expect(
      within(dialog).getByRole("link", { name: `${target.rqstNo} 배정 화면으로 이동` }),
    ).toHaveAttribute("href", `/admin/assign/assign-detail/${target.rqstNo}`);
    // 양식이 사라지므로 초점은 결과로
    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(target.statCd).toBe(PROC_STAT_CD.REQUEST);
  });
  it("일괄 배정: 처리 중에 취소하고 다시 연 모달은 앞 요청이 끝나도 닫히지 않는다", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Main />);
    await screen.findAllByText(/^DEMO-\d+$/, {}, { timeout: 3000 });

    // 응답이 오기 전에 취소·다시 열기를 하도록, 배정 응답을 다시 연 뒤까지 붙잡아 둔다(목업 지연에 기대면 느린 CI에서 깨짐).
    const realPatch = vi.mocked(patchBulkAssign).getMockImplementation()!;
    let release!: () => void;
    const held = new Promise<void>((resolve) => (release = resolve));
    vi.mocked(patchBulkAssign).mockImplementationOnce(async (body) => {
      await held;
      return realPatch(body);
    });

    const [first, second] = shownNumbers() as string[];
    await user.click(screen.getByRole("checkbox", { name: `${first} 선택` }));
    await user.click(screen.getByRole("checkbox", { name: `${second} 선택` }));
    await user.click(screen.getByRole("button", { name: "일괄 배정" }));
    const dialog = await screen.findByRole("dialog", { name: "일괄 배정" });
    await waitFor(() =>
      expect(within(dialog).getByRole("option", { name: "데모 법무법인" })).toBeInTheDocument(),
    );
    await user.selectOptions(within(dialog).getByRole("combobox"), "데모 법무법인");
    await user.click(within(dialog).getByRole("button", { name: "2건 배정하기" }));

    // 응답이 오기 전에 취소하고 다시 엶
    await user.click(within(dialog).getByRole("button", { name: "취소" }));
    await user.click(screen.getByRole("button", { name: "일괄 배정" }));
    await screen.findByRole("dialog", { name: "일괄 배정" });
    release();

    // 앞 요청이 끝나면 목록은 갱신되지만, 다시 연 모달은 그대로
    await waitFor(() => expect(shownNumbers()).not.toContain(first), { timeout: 3000 });
    expect(screen.getByRole("dialog", { name: "일괄 배정" })).toBeInTheDocument();
    expect(REGISTRATIONS.find((item) => item.rqstNo === second)?.statCd).toBe(PROC_STAT_CD.MATCH);
  });

  it("일괄 배정: 새 목록을 불러오는 동안 앞 목록에서 고른 건은 새 목록에 없으면 풀린다", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Main />);
    await screen.findAllByText(/^DEMO-\d+$/, {}, { timeout: 3000 });
    const [first] = shownNumbers() as string[];
    const target = REGISTRATIONS.find((item) => item.rqstNo === first)!;
    const before = target.statCd;

    // 다시 조회하는 동안 고르도록, 정렬을 바꾼 뒤의 조회 응답을 고른 뒤까지 붙잡아 둔다(목업 지연에 기대면 느린 CI에서 깨짐).
    const realList = vi.mocked(getSupplimentListData).getMockImplementation()!;
    let release!: () => void;
    const held = new Promise<void>((resolve) => (release = resolve));
    vi.mocked(getSupplimentListData).mockImplementationOnce(async (...args) => {
      await held;
      return realList(...args);
    });

    // 정렬을 바꿔 다시 조회하는 동안(앞 목록이 보이는 동안) 고르고, 그사이 다른 곳에서 배정되어 새 목록에서 빠짐
    await user.selectOptions(screen.getByRole("combobox", { name: "정렬 순서" }), "대출실행일 순");
    target.statCd = PROC_STAT_CD.MATCH;
    await user.click(screen.getByRole("checkbox", { name: `${first} 선택` }));
    expect(screen.getByText("1건 선택됨")).toBeInTheDocument();
    release();

    await waitFor(() => expect(shownNumbers()).not.toContain(first), { timeout: 3000 });
    expect(screen.queryByText("1건 선택됨")).not.toBeInTheDocument();
    expect(screen.getByText("배정할 의뢰를 고르면 일괄 배정할 수 있습니다.")).toBeInTheDocument();
    target.statCd = before;
  });

  it("엑셀 내보내기: 중간 쪽이 업무 실패면 앞 쪽만 담긴 파일을 내려받지 않고 실패로 끝낸다", async () => {
    renderWithProviders(<Main />);
    await waitFor(() => expect(shownNumbers().length).toBeGreaterThan(0), { timeout: 3000 });

    const download = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    const logError = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(getSupplimentListData)
      .mockResolvedValueOnce({
        code: "00",
        msg: "",
        data: { mtchList: [{ rqstNo: "DEMO-000001" }], totalPages: 2 },
      })
      .mockResolvedValueOnce({ code: "99", msg: "2쪽 조회 실패", data: null });
    await userEvent.click(screen.getByRole("button", { name: "엑셀 내보내기" }));

    await waitFor(() =>
      expect(logError).toHaveBeenCalledWith(expect.objectContaining({ message: "2쪽 조회 실패" })),
    );
    expect(getSupplimentListData).toHaveBeenLastCalledWith(
      expect.objectContaining({ pageNum: 2, pageSize: 100 }),
    );
    expect(download).not.toHaveBeenCalled();
  });
});
