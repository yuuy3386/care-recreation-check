import { describe, expect, it } from "vitest";
import type { ValidInput } from "@/data/inputs";
import { type Recreation, recreations } from "@/data/recreations";
import { type Candidate, recommend, supportLoad } from "./recommend";

/** requirements.md §4.5 の参加者（2つの例で共通） */
const participants15 = { participants: 15, wheelchair: 4, watch: 5, partial: 4, full: 2 };
const input = (staff: number, prepLimit: ValidInput["prepLimit"], overrides: Partial<ValidInput> = {}): ValidInput => ({
  ...participants15,
  staff,
  prepLimit,
  ...overrides,
});

function candidates(i: ValidInput): Candidate[] {
  const result = recommend(recreations, i);
  if (result.status !== "ok") throw new Error(`expected ok, got ${JSON.stringify(result)}`);
  return result.candidates;
}

/** [レク名, 実施方法, グループ数, 道具の変更, おすすめ度, 全員同時に必要な職員数] */
const summary = (cs: Candidate[]) =>
  cs.map((c) => [c.recreation.name, c.mode, c.groups, Boolean(c.toolTip), c.level, c.staffForAll]);

describe("支援量", () => {
  it("見守り×1 ＋ 一部介助×2 ＋ 全面介助×3（§4.5 の参加者で19）", () => {
    expect(supportLoad(input(1, 5))).toBe(19);
  });
});

describe("F-06 §4.5 入力例", () => {
  it("入力例1：職員1人／5分以内 → 椅子体操だけ（順番制3グループ、中、全員同時には3人）", () => {
    expect(summary(candidates(input(1, 5)))).toEqual([["椅子体操", "順番制", 3, false, "中", 3]]);
  });

  it("入力例2：職員3人／30分以内 → 懐メロ合唱・椅子体操（全員同時、高）、風船バレー（順番制2グループ、中）", () => {
    expect(summary(candidates(input(3, 30)))).toEqual([
      ["懐メロ合唱", "全員同時", 1, false, "高", 2],
      ["椅子体操", "全員同時", 1, false, "高", 3],
      ["風船バレー", "順番制", 2, false, "中", 4],
    ]);
  });

  it("参考：職員3人／5分以内 → 椅子体操（高）、風船バレー（中）の2件", () => {
    expect(summary(candidates(input(3, 5)))).toEqual([
      ["椅子体操", "全員同時", 1, false, "高", 3],
      ["風船バレー", "順番制", 2, false, "中", 4],
    ]);
  });

  it("参考：職員1人／30分以内 → 懐メロ合唱（2グループ）、椅子体操（3グループ）の2件", () => {
    expect(summary(candidates(input(1, 30)))).toEqual([
      ["懐メロ合唱", "順番制", 2, false, "中", 2],
      ["椅子体操", "順番制", 3, false, "中", 3],
    ]);
  });

  it("参考：職員0人 → 該当なし（no-staff）", () => {
    expect(recommend(recreations, input(0, 30))).toEqual({ status: "empty", reason: "no-staff" });
  });
});

describe("F-04 除外", () => {
  const names = (i: ValidInput) => {
    const r = recommend(recreations, i);
    return r.status === "ok" ? r.candidates.map((c) => c.recreation.name) : [];
  };

  it("全面介助が1人以上いると、冬のカルタは出ない（カルタだけのデータで、全面介助0人なら出ることと比較）", () => {
    const karutaOnly = recreations.filter((r) => r.id === "karuta");
    const small = { participants: 8, wheelchair: 0, watch: 0, partial: 0 };
    expect(recommend(karutaOnly, input(10, 30, { ...small, full: 1 }))).toEqual({ status: "empty", reason: "none" });
    expect(recommend(karutaOnly, input(10, 30, { ...small, full: 0 })).status).toBe("ok");
  });

  it("車椅子が1人以上で5分以内だと、道具の変更が必要なレクは出ない", () => {
    for (const name of ["冬のカルタ", "輪投げ", "季節の貼り絵"]) expect(names(input(10, 5))).not.toContain(name);
  });

  it("道具の変更で準備時間が延び、上限を超えると除外（貼り絵は35分で30分以内に入らない）", () => {
    const paperOnly = recreations.filter((r) => r.id === "paper-collage");
    expect(recommend(paperOnly, input(10, 30, { wheelchair: 1 })).status).toBe("empty");
    expect(recommend(paperOnly, input(10, 30, { wheelchair: 0 })).status).toBe("ok");
  });

  it("グループ数が4以上になると除外（風船バレーは職員1人で 19÷6＝4）", () => {
    expect(names(input(1, 5))).not.toContain("風船バレー");
  });
});

describe("F-05/F-07 実施方法・おすすめ度・理由と工夫", () => {
  const ringToss = recreations.filter((r) => r.id === "ring-toss");

  it("順番制と道具の変更の両方が必要なら「低」で、工夫を2つ表示する（輪投げ、入力例2）", () => {
    const result = recommend(ringToss, input(3, 30));
    if (result.status !== "ok") throw new Error("expected ok");
    const [c] = result.candidates;
    expect(c.mode).toBe("順番制");
    expect(c.groups).toBe(3);
    expect(c.toolTip).toBe("的を台に載せ、投げる距離を短くする");
    expect(c.actualPrep).toBe(20);
    expect(c.level).toBe("低");
    expect(c.tips).toHaveLength(2);
  });

  it("入力例2で輪投げは4位のため表示されない（最大3件）", () => {
    const cs = candidates(input(3, 30));
    expect(cs).toHaveLength(3);
    expect(cs.map((c) => c.recreation.name)).not.toContain("輪投げ");
  });

  it("全候補に理由があり、全員同時・道具そのままなら工夫はない", () => {
    for (const c of candidates(input(3, 30))) expect(c.reasons.length).toBeGreaterThan(0);
    const [song] = candidates(input(3, 30));
    expect(song.tips).toEqual([]);
    expect(song.reasons).toContain("職員3人で15人が全員同時に参加できる");
  });

  it("順番制の工夫にグループ数を含める", () => {
    const [chair] = candidates(input(1, 5));
    expect(chair.tips[0]).toMatch(/^3グループに分けて交代で行う。/);
  });
});

describe("F-08 該当なし", () => {
  it("職員がいても条件を満たすレクがなければ none", () => {
    const longPrep: Recreation = { ...recreations[0], prepMinutes: 30 };
    expect(recommend([longPrep], input(3, 5))).toEqual({ status: "empty", reason: "none" });
  });
});
