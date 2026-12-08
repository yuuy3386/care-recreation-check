import { describe, expect, it } from "vitest";
import {
  type Conditions,
  participationOptions,
  prepOptions,
  supportOptions,
} from "@/data/conditions";
import { type Recreation, recreations } from "@/data/recreations";
import { type Candidate, recommend } from "./recommend";

function okCandidates(conditions: Conditions): Candidate[] {
  const result = recommend(recreations, conditions);
  if (result.status !== "ok") throw new Error(`expected ok, got ${result.status}`);
  return result.candidates;
}

const summary = (cs: Candidate[]) => cs.map((c) => [c.recreation.name, c.score, c.level]);

/** テスト用の最小データ */
function rec(overrides: Partial<Recreation> = {}): Recreation {
  return {
    id: "test",
    name: "テストレク",
    prepMinutes: 5,
    participation: {
      sit: { fit: "best", reason: "座ってできる" },
      stand: { fit: "best", reason: "立ってできる" },
      watch: { fit: "best", reason: "見てできる" },
    },
    support: {
      light: { fit: "best", reason: "少なめでできる" },
      watch: { fit: "best", reason: "見守りでできる" },
      heavy: { fit: "best", reason: "手厚くできる" },
    },
    ...overrides,
  };
}

describe("F-02 未選択時は表示しない", () => {
  it.each<Conditions>([
    {},
    { participation: "sit" },
    { participation: "sit", support: "watch" },
    { support: "any", prep: "any" },
  ])("3問そろうまで incomplete: %o", (conditions) => {
    expect(recommend(recreations, conditions)).toEqual({ status: "incomplete" });
  });
});

describe("F-03 必須条件で除外する", () => {
  it("準備時間の上限を超えるレクは出ない（5分以内でカルタは出ない）", () => {
    const names = okCandidates({ participation: "any", support: "any", prep: 5 }).map(
      (c) => c.recreation.name,
    );
    expect(names).not.toContain("冬のカルタ");
    expect(names).not.toContain("輪投げ");
    expect(names).not.toContain("季節の貼り絵");
  });

  it("参加方法が×のレクは出ない（立って動けるで合唱・カルタ・貼り絵は出ない）", () => {
    const names = okCandidates({ participation: "stand", support: "any", prep: "any" }).map(
      (c) => c.recreation.name,
    );
    expect(names).not.toContain("懐メロ合唱");
    expect(names).not.toContain("冬のカルタ");
    expect(names).not.toContain("季節の貼り絵");
  });

  it("サポートが×のレクは出ない（手厚いでカルタは出ない）", () => {
    const names = okCandidates({ participation: "sit", support: "heavy", prep: "any" }).map(
      (c) => c.recreation.name,
    );
    expect(names).not.toContain("冬のカルタ");
  });
});

describe("F-04 おすすめ順に表示（requirements.md §4.4）", () => {
  it("パターン1：座って／見守り／5分以内 → 椅子体操・風船バレー・懐メロ合唱", () => {
    expect(summary(okCandidates({ participation: "sit", support: "watch", prep: 5 }))).toEqual([
      ["椅子体操", 4, "高"],
      ["風船バレー", 3, "中"],
      ["懐メロ合唱", 3, "中"],
    ]);
  });

  it("パターン2：見る・聞く／見守り／15分以内 → 懐メロ合唱・椅子体操・冬のカルタ（低）", () => {
    expect(summary(okCandidates({ participation: "watch", support: "watch", prep: 15 }))).toEqual([
      ["懐メロ合唱", 4, "高"],
      ["椅子体操", 3, "中"],
      ["冬のカルタ", 2, "低"],
    ]);
  });

  it("参考：パターン1を30分以内にすると、同点では参加方法◎のカルタが合唱より上になる", () => {
    expect(summary(okCandidates({ participation: "sit", support: "watch", prep: 30 }))).toEqual([
      ["椅子体操", 4, "高"],
      ["風船バレー", 3, "中"],
      ["冬のカルタ", 3, "中"],
    ]);
  });

  it("参考：すべて特に条件なし → 準備時間の短い順・並び順で3件すべて高", () => {
    expect(summary(okCandidates({ participation: "any", support: "any", prep: "any" }))).toEqual([
      ["椅子体操", 4, "高"],
      ["風船バレー", 4, "高"],
      ["懐メロ合唱", 4, "高"],
    ]);
  });

  it("最大3件まで", () => {
    for (const p of participationOptions)
      for (const s of supportOptions)
        for (const t of prepOptions) {
          const r = recommend(recreations, { participation: p.value, support: s.value, prep: t.value });
          if (r.status === "ok") expect(r.candidates.length).toBeLessThanOrEqual(3);
        }
  });
});

describe("F-06 理由と工夫を添える", () => {
  it("すべての候補に理由が1つ以上ある", () => {
    for (const c of okCandidates({ participation: "any", support: "any", prep: "any" })) {
      expect(c.reasons.length).toBeGreaterThan(0);
    }
  });

  it("「低」の候補（カルタ）は理由と工夫2つを持つ", () => {
    const karuta = okCandidates({ participation: "watch", support: "watch", prep: 15 }).find(
      (c) => c.recreation.name === "冬のカルタ",
    )!;
    expect(karuta.level).toBe("低");
    expect(karuta.reasons).toEqual(["準備15分でできる"]);
    expect(karuta.tips).toEqual([
      "読み手役や、札を見つけて知らせる役で参加してもらう",
      "職員が近くで取り札の位置を声かけする",
    ]);
  });

  it("◎だけの候補には工夫がなく、○の軸の数だけ工夫が付く", () => {
    const [chair, balloon] = okCandidates({ participation: "sit", support: "watch", prep: 5 });
    expect(chair.tips).toEqual([]);
    expect(balloon.tips).toEqual(["風船を打つ方向を決め、職員は全体が見える位置に立つ"]);
  });
});

describe("F-07 該当なし（テスト用データ）", () => {
  it("準備時間の上限を超えるレクしかない → empty", () => {
    expect(
      recommend([rec({ prepMinutes: 30 })], { participation: "sit", support: "light", prep: 5 }),
    ).toEqual({ status: "empty" });
  });

  it("参加方法が×のレクしかない → empty", () => {
    const r = rec({
      participation: { sit: { fit: "ng" }, stand: { fit: "ng" }, watch: { fit: "ng" } },
    });
    expect(recommend([r], { participation: "sit", support: "any", prep: "any" })).toEqual({
      status: "empty",
    });
  });

  it("工夫の文言がない○は×として扱う → empty", () => {
    const r = rec({
      support: {
        light: { fit: "ok", tip: "" },
        watch: { fit: "ok", tip: "  " },
        heavy: { fit: "ng" },
      },
    });
    expect(recommend([r], { participation: "any", support: "light", prep: "any" })).toEqual({
      status: "empty",
    });
  });
});

describe("候補データの整合性", () => {
  it("すべての○に工夫、すべての◎に理由の文言がある", () => {
    for (const r of recreations) {
      for (const fit of [...Object.values(r.participation), ...Object.values(r.support)]) {
        if (fit.fit === "ok") expect(fit.tip.trim(), r.name).not.toBe("");
        if (fit.fit === "best") expect(fit.reason.trim(), r.name).not.toBe("");
      }
    }
  });

  it("現在の6件では全64通りの組み合わせで1件以上の候補が出る（差し替えで0件が生じたら検知）", () => {
    const zero: string[] = [];
    for (const p of participationOptions)
      for (const s of supportOptions)
        for (const t of prepOptions) {
          const r = recommend(recreations, { participation: p.value, support: s.value, prep: t.value });
          if (r.status === "empty") zero.push(`${p.label}/${s.label}/${t.label}`);
        }
    expect(zero).toEqual([]);
  });
});
