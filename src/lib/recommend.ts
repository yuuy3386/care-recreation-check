import type { ValidInput } from "@/data/inputs";
import type { Recreation } from "@/data/recreations";

export type Level = "高" | "中" | "低";
export type Mode = "全員同時" | "順番制";

export type Candidate = {
  recreation: Recreation;
  mode: Mode;
  /** グループ数（全員同時なら1） */
  groups: number;
  /** 道具の変更が必要なときの内容 */
  toolTip?: string;
  /** 実際の準備時間（道具の変更の追加分を含む） */
  actualPrep: number;
  /** 全員同時に行うために必要な職員数 */
  staffForAll: number;
  level: Level;
  reasons: string[];
  tips: string[];
};

export type RecommendResult =
  | { status: "empty"; reason: "no-staff" | "none" }
  | { status: "ok"; candidates: Candidate[] };

export const MAX_CANDIDATES = 3;
export const MAX_GROUPS = 3;

/** 支援量 ＝ 見守り・声かけ×1 ＋ 一部介助×2 ＋ 全面介助×3 */
export function supportLoad(input: ValidInput): number {
  return input.watch + input.partial * 2 + input.full * 3;
}

const LEVELS: Level[] = ["高", "中", "低"];

/**
 * requirements.md §4.3 の判定ルール。
 * 年齢層と男女の内訳は ValidInput に含まれず、判定に使わない。
 */
export function recommend(recreations: Recreation[], input: ValidInput): RecommendResult {
  if (input.staff === 0) return { status: "empty", reason: "no-staff" };

  const load = supportLoad(input);

  const evaluated = recreations.flatMap((recreation, index) => {
    const toolChange =
      input.wheelchair > 0 && recreation.wheelchair.kind === "tool" ? recreation.wheelchair : undefined;
    const toolTip = toolChange?.tip;
    const actualPrep = recreation.prepMinutes + (toolChange?.extraMinutes ?? 0);

    // 除外（必須条件）
    if (actualPrep > input.prepLimit) return [];
    if (input.full > 0 && !recreation.fullAssistOk) return [];

    const groups = Math.max(
      1,
      Math.ceil(input.participants / recreation.maxSimultaneous),
      Math.ceil(load / (input.staff * recreation.staffCapacity)),
    );
    if (groups > MAX_GROUPS) return [];

    const staffForAll = Math.max(1, Math.ceil(load / recreation.staffCapacity));
    const mode: Mode = groups === 1 ? "全員同時" : "順番制";
    const adjustments = (mode === "順番制" ? 1 : 0) + (toolTip ? 1 : 0);

    const reasons = [
      recreation.reason,
      mode === "全員同時"
        ? `職員${input.staff}人で${input.participants}人が全員同時に参加できる`
        : `職員${input.staff}人で、${groups}グループに分ければ全員が参加できる`,
      `準備${actualPrep}分でできる`,
    ];
    const tips = [
      ...(mode === "順番制" ? [`${groups}グループに分けて交代で行う。${recreation.turnTip}`] : []),
      ...(toolTip ? [`車椅子の方のために道具を変える：${toolTip}`] : []),
    ];

    return [
      {
        candidate: {
          recreation,
          mode,
          groups,
          toolTip,
          actualPrep,
          staffForAll,
          level: LEVELS[adjustments],
          reasons,
          tips,
        } satisfies Candidate,
        adjustments,
        index,
      },
    ];
  });

  if (evaluated.length === 0) return { status: "empty", reason: "none" };

  // 並び順：おすすめ度 → グループ数 → 全員同時に必要な職員数 → 実際の準備時間 → データの並び順
  evaluated.sort(
    (a, b) =>
      a.adjustments - b.adjustments ||
      a.candidate.groups - b.candidate.groups ||
      a.candidate.staffForAll - b.candidate.staffForAll ||
      a.candidate.actualPrep - b.candidate.actualPrep ||
      a.index - b.index,
  );

  return { status: "ok", candidates: evaluated.slice(0, MAX_CANDIDATES).map((e) => e.candidate) };
}
