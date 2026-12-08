import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { recreations } from "@/data/recreations";
import { RecPicker } from "./RecPicker";

const GUIDE = "すべての項目を正しく入力すると候補が表示されます";

/** 入力のまとめの値（dd）を、中の span 分割に関係なく全文で探す */
const summaryValue = (text: string) =>
  screen.getByText((_, el) => el?.tagName === "DD" && el.textContent === text);

function setup() {
  const user = userEvent.setup();
  render(<RecPicker recreations={recreations} />);
  const field = (name: string) => screen.getByRole("spinbutton", { name });
  const setCount = async (name: string, value: string) => {
    await user.clear(field(name));
    if (value !== "") await user.type(field(name), value);
  };
  const choose = async (group: string, label: string) =>
    user.click(within(screen.getByRole("group", { name: group })).getByRole("radio", { name: label }));
  const cardNames = () =>
    screen.queryAllByRole("article").map((a) => within(a).getByRole("heading", { level: 3 }).textContent);

  /** requirements.md §4.5 の参加者（職員数・準備時間は別に入れる） */
  const fillParticipants = async () => {
    await setCount("参加人数", "15");
    await choose("年齢層", "80代中心");
    await setCount("男性の人数", "6");
    await setCount("女性の人数", "9");
    await setCount("車椅子で参加する人数", "4");
    await setCount("見守り・声かけ", "5");
    await setCount("一部介助", "4");
    await setCount("全面介助", "2");
  };

  return { user, field, setCount, choose, cardNames, fillParticipants };
}

describe("RecPicker", () => {
  it("F-01/F-02: 初回は全項目が空欄で、未入力の項目を案内し候補は出さない", () => {
    const { field } = setup();
    for (const name of ["参加人数", "男性の人数", "職員数"]) expect(field(name)).toHaveValue(null);
    expect(screen.getAllByRole("spinbutton")).toHaveLength(8);
    expect(screen.getByText(/^未入力の項目：参加人数、年齢層、/)).toBeInTheDocument();
    expect(screen.getByText(GUIDE)).toBeInTheDocument();
    expect(screen.queryAllByRole("article")).toHaveLength(0);
  });

  it("入力は参加者・必要な支援・体制のまとまりで、数字欄は数字キーボード", () => {
    const { field } = setup();
    for (const name of ["参加者", "必要な支援", "体制", "男女の内訳", "年齢層", "準備時間"]) {
      expect(screen.getByRole("group", { name })).toBeInTheDocument();
    }
    expect(field("参加人数")).toHaveAttribute("inputmode", "numeric");
  });

  it("F-06: 入力例1 → 入力例2 に変えると、その場で候補と実施方法が変わる", async () => {
    const { setCount, choose, cardNames, fillParticipants } = setup();
    await fillParticipants();
    await setCount("職員数", "1");
    await choose("準備時間", "5分以内");

    expect(cardNames()).toEqual(["1位椅子体操"]);
    const [chair] = screen.getAllByRole("article");
    expect(within(chair).getByText("順番制（3グループ）")).toBeInTheDocument();
    expect(within(chair).getByText("全員同時に行うには職員3人が必要")).toBeInTheDocument();
    expect(within(chair).getByText("おすすめ度：中")).toBeInTheDocument();

    await setCount("職員数", "3");
    await choose("準備時間", "30分以内");
    expect(cardNames()).toEqual(["1位懐メロ合唱", "2位椅子体操", "3位風船バレー"]);
    const [song, , balloon] = screen.getAllByRole("article");
    expect(within(song).getByText("全員同時")).toBeInTheDocument();
    expect(within(song).getByText("おすすめ度：高")).toBeInTheDocument();
    expect(within(balloon).getByText("順番制（2グループ）")).toBeInTheDocument();
  });

  it("F-03: 男女比・個別介助が必要な人数・担当職員を自動表示し、年齢層や男女の内訳を変えても候補は変わらない", async () => {
    const { setCount, choose, cardNames, fillParticipants } = setup();
    await fillParticipants();
    await setCount("職員数", "3");
    await choose("準備時間", "30分以内");
    expect(summaryValue("男性：女性 ≈ 4：6（6人・9人）")).toBeInTheDocument();
    expect(screen.getByText("6人（一部4人・全面2人）")).toBeInTheDocument();
    expect(screen.getByText("3人")).toBeInTheDocument();
    expect(screen.queryByText(/支援なし/)).not.toBeInTheDocument();
    const before = cardNames();

    await choose("年齢層", "幅広い");
    await setCount("男性の人数", "7");
    await setCount("女性の人数", "8");
    expect(summaryValue("男性：女性 ≈ 5：5（7人・8人）")).toBeInTheDocument();
    expect(cardNames()).toEqual(before);
  });

  it("空欄と0人を区別する：職員数が空欄なら未入力、0なら欄の近くにエラー", async () => {
    const { field, setCount, choose, fillParticipants } = setup();
    await fillParticipants();
    await choose("準備時間", "30分以内");
    expect(screen.getByText("未入力の項目：職員数")).toBeInTheDocument();
    expect(screen.getByText(GUIDE)).toBeInTheDocument();

    await setCount("職員数", "0");
    expect(screen.queryByText(/未入力の項目/)).not.toBeInTheDocument();
    expect(field("職員数")).toHaveAttribute("aria-invalid", "true");
    expect(field("職員数")).toHaveAccessibleDescription("担当職員を1人以上入力してください");
    expect(screen.getByText(GUIDE)).toBeInTheDocument();
    expect(screen.queryAllByRole("article")).toHaveLength(0);
  });

  it("F-02: 範囲外・矛盾は欄の近くに文字で示し、候補を出さない", async () => {
    const { field, setCount, choose, fillParticipants } = setup();
    await fillParticipants();
    await setCount("職員数", "3");
    await choose("準備時間", "30分以内");
    expect(screen.getAllByRole("article")).toHaveLength(3);

    await setCount("女性の人数", "8");
    expect(screen.getByText("男性と女性の合計（14人）が参加人数（15人）と一致しません")).toBeInTheDocument();
    expect(field("男性の人数")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("入力内容を確認してください（1件）")).toBeInTheDocument();
    expect(screen.queryAllByRole("article")).toHaveLength(0);

    await setCount("女性の人数", "9");
    await setCount("参加人数", "0");
    expect(field("参加人数")).toHaveAccessibleDescription("参加人数は1人以上で入力してください");
  });
});
