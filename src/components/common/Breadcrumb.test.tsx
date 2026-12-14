import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import Breadcrumb from "./Breadcrumb";

const pathname = vi.hoisted(() => ({ value: "/admin/assign/assign-create" }));
vi.mock("next/navigation", () => ({ usePathname: () => pathname.value }));

describe("Breadcrumb", () => {
  it("현재 위치 내비게이션 안에 경로를 차례로 보여 주고 마지막 항목만 지금 화면으로 알린다", () => {
    render(<Breadcrumb />);
    const nav = screen.getByRole("navigation", { name: "현재 위치" });
    const items = within(nav).getAllByRole("listitem");
    expect(items.map((item) => item.textContent)).toEqual(["배정관리", "전자등기 신규등록"]);
    // 앞 항목은 그 목록으로 가는 링크, 마지막 항목만 지금 화면
    expect(within(items[0]).getByRole("link")).toHaveAttribute("href", "/admin/assign");
    expect(within(items[0]).getByRole("link")).not.toHaveAttribute("aria-current");
    expect(within(items[1]).getByText("전자등기 신규등록").closest("a")).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("금융기관 경로는 금융기관 이름표를 쓴다", () => {
    pathname.value = "/financial/request-list/request";
    render(<Breadcrumb />);
    expect(screen.getByText("전자등기 의뢰").closest("a")).toHaveAttribute("aria-current", "page");
  });
});
