import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { type Recreation, recreations } from "@/data/recreations";
import { RecPicker } from "./RecPicker";

const GUIDE = "3つの条件を選ぶと候補が表示されます";

function setup(data: Recreation[] = recreations) {
  const user = userEvent.setup();
  render(<RecPicker recreations={data} />);
  const group = (name: RegExp) => screen.getByRole("group", { name });
  const choose = async (groupName: RegExp, label: string) =>
    user.click(within(group(groupName)).getByRole("radio", { name: label }));
  const cardNames = () =>
    screen.queryAllByRole("article").map((a) => within(a).getByRole("heading", { level: 3 }).textContent);
  return { user, group, choose, cardNames };
}

describe("RecPicker", () => {
  it("F-01/F-02: 初回は3問すべて未選択で、候補は出ず案内文が出る", () => {
    const { group } = setup();
    for (const name of [/主な参加方法/, /必要なサポート/, /準備時間/]) {
      const radios = within(group(name)).getAllByRole("radio");
      expect(radios).toHaveLength(4);
      for (const r of radios) expect(r).not.toBeChecked();
    }
    expect(screen.getByText(GUIDE)).toBeInTheDocument();
    expect(screen.queryAllByRole("article")).toHaveLength(0);
  });

  it("2問だけ選んでも候補は出ない", async () => {
    const { choose } = setup();
    await choose(/主な参加方法/, "座って参加");
    await choose(/必要なサポート/, "見守り・声かけ");
    expect(screen.getByText(GUIDE)).toBeInTheDocument();
    expect(screen.queryAllByRole("article")).toHaveLength(0);
  });

  it("F-04: パターン1 → パターン2 に選び直すと、その場で順位が変わる", async () => {
    const { choose, cardNames } = setup();
    await choose(/主な参加方法/, "座って参加");
    await choose(/必要なサポート/, "見守り・声かけ");
    await choose(/準備時間/, "5分以内");
    expect(cardNames()).toEqual(["1位椅子体操", "2位風船バレー", "3位懐メロ合唱"]);

    await choose(/主な参加方法/, "見る・聞く中心");
    await choose(/準備時間/, "15分以内");
    expect(cardNames()).toEqual(["1位懐メロ合唱", "2位椅子体操", "3位冬のカルタ"]);
  });

  it("F-05/F-06: おすすめ度を文字で示し、「低」には理由と工夫2つを表示する", async () => {
    const { choose } = setup();
    await choose(/主な参加方法/, "見る・聞く中心");
    await choose(/必要なサポート/, "見守り・声かけ");
    await choose(/準備時間/, "15分以内");

    const [first, , third] = screen.getAllByRole("article");
    expect(within(first).getByText("おすすめ度：高")).toBeInTheDocument();
    expect(within(third).getByText("おすすめ度：低")).toBeInTheDocument();
    expect(within(third).getByText("準備15分でできる")).toBeInTheDocument();
    expect(within(third).getByText("実施時の工夫")).toBeInTheDocument();
    expect(within(third).getByText("読み手役や、札を見つけて知らせる役で参加してもらう")).toBeInTheDocument();
    expect(within(third).getByText("職員が近くで取り札の位置を声かけする")).toBeInTheDocument();
  });

  it("F-07: 該当0件ならその旨を表示する（テスト用データ）", async () => {
    const longPrep: Recreation = { ...recreations[0], id: "long", name: "長い準備のレク", prepMinutes: 30 };
    const { choose } = setup([longPrep]);
    await choose(/主な参加方法/, "特に条件なし");
    await choose(/必要なサポート/, "特に条件なし");
    await choose(/準備時間/, "5分以内");
    expect(screen.getByText(/条件に合うレクがありません/)).toBeInTheDocument();
    expect(screen.queryAllByRole("article")).toHaveLength(0);
  });

  it("キーボード: Tab で問に入り、矢印キーで選択が動く", async () => {
    const { user, group } = setup();
    await user.tab();
    const radios = within(group(/主な参加方法/)).getAllByRole("radio");
    expect(radios[0]).toHaveFocus();
    await user.keyboard(" ");
    expect(radios[0]).toBeChecked();
    await user.keyboard("{ArrowRight}");
    expect(radios[1]).toBeChecked();
  });
});
