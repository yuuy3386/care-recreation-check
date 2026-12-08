import { describe, expect, it } from "vitest";
import { type FormState, emptyForm } from "@/data/inputs";
import { validate } from "./validate";

/** requirements.md §4.5 の入力例1 */
const example1: FormState = {
  participants: "15",
  ageGroup: "80s",
  male: "6",
  female: "9",
  wheelchair: "4",
  watch: "5",
  partial: "4",
  full: "2",
  staff: "1",
  prep: 5,
};

describe("F-02 未入力", () => {
  it("初回はすべて未入力で、画面の並び順に項目名を返し、input は返さない", () => {
    const v = validate(emptyForm);
    expect(v.missing).toEqual([
      "参加人数",
      "年齢層",
      "男性の人数",
      "女性の人数",
      "車椅子で参加する人数",
      "見守り・声かけ",
      "一部介助",
      "全面介助",
      "職員数",
      "準備時間",
    ]);
    expect(v.errors).toEqual({});
    expect(v.input).toBeUndefined();
  });

  it("空欄は未入力、\"0\" は入力済みとして区別する", () => {
    const blank = validate({ ...example1, wheelchair: "" });
    expect(blank.missing).toEqual(["車椅子で参加する人数"]);
    expect(blank.input).toBeUndefined();

    const zero = validate({ ...example1, wheelchair: "0" });
    expect(zero.missing).toEqual([]);
    expect(zero.input?.wheelchair).toBe(0);
  });

  it("すべて正しいときだけ input を返す（年齢層と男女の内訳は含めない）", () => {
    expect(validate(example1).input).toEqual({
      participants: 15,
      wheelchair: 4,
      watch: 5,
      partial: 4,
      full: 2,
      staff: 1,
      prepLimit: 5,
    });
  });
});

describe("F-02 範囲外・矛盾", () => {
  it("参加人数0人・職員0人はエラー（空欄の未入力とは別に扱う）", () => {
    expect(validate({ ...example1, participants: "0" }).errors.participants).toBe("参加人数は1人以上で入力してください");
    const v = validate({ ...example1, staff: "0" });
    expect(v.errors.staff).toBe("担当職員を1人以上入力してください");
    expect(v.missing).toEqual([]);
    expect(v.input).toBeUndefined();
    expect(validate({ ...example1, staff: "1" }).input?.staff).toBe(1);
  });

  it.each([
    ["participants", "31", "30人以下で入力してください"],
    ["staff", "11", "10人以下で入力してください"],
    ["watch", "1.5", "0以上の整数で入力してください"],
    ["full", "-1", "0以上の整数で入力してください"],
  ] as const)("%s=%s はエラー", (key, value, message) => {
    const v = validate({ ...example1, [key]: value });
    expect(v.errors[key]).toBe(message);
    expect(v.input).toBeUndefined();
  });

  it("男性＋女性が参加人数と一致しないとエラー", () => {
    const v = validate({ ...example1, male: "6", female: "8" });
    expect(v.errors.gender).toBe("男性と女性の合計（14人）が参加人数（15人）と一致しません");
    expect(v.input).toBeUndefined();
  });

  it("車椅子が参加人数を超えるとエラー", () => {
    expect(validate({ ...example1, wheelchair: "16" }).errors.wheelchair).toBe("参加人数（15人）以下で入力してください");
  });

  it("支援の合計が参加人数を超えるとエラー（ちょうど同じならよい）", () => {
    expect(validate({ ...example1, watch: "10" }).errors.support).toBe(
      "支援が必要な人の合計（16人）が参加人数（15人）を超えています",
    );
    expect(validate({ ...example1, watch: "9" }).errors.support).toBeUndefined();
  });

  it("参加人数が未入力の間は、参加人数との関係のチェックはしない", () => {
    const v = validate({ ...example1, participants: "", wheelchair: "20" });
    expect(v.errors).toEqual({});
    expect(v.missing).toEqual(["参加人数"]);
  });
});
