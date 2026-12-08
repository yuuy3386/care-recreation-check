import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { recreation } from "@/data/recreation";
import { PrepChecklist } from "./PrepChecklist";

function setup() {
  const user = userEvent.setup();
  render(<PrepChecklist recreation={recreation} />);
  return { user, status: () => screen.getByRole("status") };
}

describe("PrepChecklist", () => {
  it("F-01: 初回表示でレク名と固定3項目が見え、すべて未チェック", () => {
    const { status } = setup();
    expect(screen.getByRole("heading", { level: 1, name: "冬のカルタ" })).toBeInTheDocument();
    const boxes = screen.getAllByRole("checkbox");
    expect(boxes).toHaveLength(3);
    for (const name of ["読み札", "取り札", "机"]) {
      expect(screen.getByRole("checkbox", { name })).not.toBeChecked();
    }
    expect(status()).toHaveTextContent("残り3件");
  });

  it("F-02: 行をタップしてチェックと解除ができる", async () => {
    const { user } = setup();
    const box = screen.getByRole("checkbox", { name: "読み札" });
    // 行（label）全体のどこを押しても切り替わることを、項目名テキストのクリックで確認
    await user.click(screen.getByText("読み札"));
    expect(box).toBeChecked();
    await user.click(screen.getByText("読み札"));
    expect(box).not.toBeChecked();
  });

  it("F-03: 残り3件 → 2件チェックで残り1件 → 全件で準備完了 → 1件解除で残り1件", async () => {
    const { user, status } = setup();
    expect(status()).toHaveTextContent("残り3件");
    await user.click(screen.getByRole("checkbox", { name: "読み札" }));
    await user.click(screen.getByRole("checkbox", { name: "取り札" }));
    expect(status()).toHaveTextContent("残り1件");
    await user.click(screen.getByRole("checkbox", { name: "机" }));
    expect(status()).toHaveTextContent("準備完了");
    await user.click(screen.getByRole("checkbox", { name: "取り札" }));
    expect(status()).toHaveTextContent("残り1件");
  });

  it("キーボード（Tab + Space）で操作できる", async () => {
    const { user, status } = setup();
    await user.tab();
    expect(screen.getByRole("checkbox", { name: "読み札" })).toHaveFocus();
    await user.keyboard(" ");
    expect(screen.getByRole("checkbox", { name: "読み札" })).toBeChecked();
    expect(status()).toHaveTextContent("残り2件");
  });
});
