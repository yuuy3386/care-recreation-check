import { describe, expect, it } from "vitest";
import { emptyForm } from "@/data/inputs";
import { genderRatio, unsupportedCount } from "./summary";

describe("F-03 男女比", () => {
  it("男性6・女性9 → 男性40%・女性60%", () => {
    expect(genderRatio({ ...emptyForm, male: "6", female: "9" })).toEqual({ male: 40, female: 60 });
  });

  it("四捨五入しても合計100%になる（1:2 → 33%・67%）", () => {
    expect(genderRatio({ ...emptyForm, male: "1", female: "2" })).toEqual({ male: 33, female: 67 });
  });

  it("片方が0人でも表示する（0:5 → 0%・100%）", () => {
    expect(genderRatio({ ...emptyForm, male: "0", female: "5" })).toEqual({ male: 0, female: 100 });
  });

  it("未入力・合計0人・不正な値なら表示しない", () => {
    expect(genderRatio({ ...emptyForm, male: "6" })).toBeNull();
    expect(genderRatio({ ...emptyForm, male: "0", female: "0" })).toBeNull();
    expect(genderRatio({ ...emptyForm, male: "1.5", female: "2" })).toBeNull();
  });
});

describe("F-03 支援なしの人数", () => {
  it("参加人数 − 支援が必要な人の合計", () => {
    expect(unsupportedCount({ ...emptyForm, participants: "15", watch: "5", partial: "4", full: "2" })).toBe(4);
    expect(unsupportedCount({ ...emptyForm, participants: "11", watch: "5", partial: "4", full: "2" })).toBe(0);
  });

  it("未入力や合計超過のときは表示しない", () => {
    expect(unsupportedCount({ ...emptyForm, participants: "15", watch: "5", partial: "4" })).toBeNull();
    expect(unsupportedCount({ ...emptyForm, participants: "10", watch: "5", partial: "4", full: "2" })).toBeNull();
  });
});
