import { describe, expect, it } from "vitest";
import { emptyForm } from "@/data/inputs";
import { formatGenderRatio, genderRatio, individualCare, staffCount } from "./summary";

const ratioText = (male: string, female: string) => {
  const r = genderRatio({ ...emptyForm, male, female });
  return r && formatGenderRatio(r);
};

describe("F-03 男女比（合計10の概算比）", () => {
  it("男性5・女性7 →「男性：女性 ≈ 4：6（5人・7人）」", () => {
    expect(ratioText("5", "7")).toBe("男性：女性 ≈ 4：6（5人・7人）");
  });

  it("男性6・女性9 → 4：6、合計はいつも10", () => {
    expect(ratioText("6", "9")).toBe("男性：女性 ≈ 4：6（6人・9人）");
    expect(genderRatio({ ...emptyForm, male: "1", female: "2" })).toMatchObject({ male: 3, female: 7 });
    expect(genderRatio({ ...emptyForm, male: "7", female: "8" })).toMatchObject({ male: 5, female: 5 });
  });

  it("片方が0人でも表示する（0:5 → 0：10）", () => {
    expect(ratioText("0", "5")).toBe("男性：女性 ≈ 0：10（0人・5人）");
  });

  it("未入力・合計0人・不正な値なら表示しない", () => {
    expect(genderRatio({ ...emptyForm, male: "6" })).toBeNull();
    expect(genderRatio({ ...emptyForm, male: "0", female: "0" })).toBeNull();
    expect(genderRatio({ ...emptyForm, male: "1.5", female: "2" })).toBeNull();
  });
});

describe("F-03 個別介助が必要な人数", () => {
  it("一部介助＋全面介助（見守り・声かけは含めない）", () => {
    expect(individualCare({ ...emptyForm, watch: "5", partial: "4", full: "2" })).toEqual({ total: 6, partial: 4, full: 2 });
    expect(individualCare({ ...emptyForm, partial: "0", full: "0" })).toEqual({ total: 0, partial: 0, full: 0 });
  });

  it("どちらかが未入力・不正なら表示しない", () => {
    expect(individualCare({ ...emptyForm, partial: "4" })).toBeNull();
    expect(individualCare({ ...emptyForm, partial: "4", full: "x" })).toBeNull();
  });
});

describe("F-03 担当職員", () => {
  it("1〜10人なら表示し、空欄・0人・範囲外は表示しない", () => {
    expect(staffCount({ ...emptyForm, staff: "3" })).toBe(3);
    expect(staffCount({ ...emptyForm, staff: "" })).toBeNull();
    expect(staffCount({ ...emptyForm, staff: "0" })).toBeNull();
    expect(staffCount({ ...emptyForm, staff: "11" })).toBeNull();
  });
});
