import type { Conditions } from "@/data/conditions";
import type { Fit, Recreation } from "@/data/recreations";

export type Level = "高" | "中" | "低";

export type Candidate = {
  recreation: Recreation;
  score: number;
  level: Level;
  reasons: string[];
  tips: string[];
};

export type RecommendResult =
  | { status: "incomplete" }
  | { status: "empty" }
  | { status: "ok"; candidates: Candidate[] };

export const MAX_CANDIDATES = 3;

type Evaluated = { points: number; reason?: string; tip?: string };

/** ◎=2点（理由）、○=1点（工夫）。×や工夫の文言がない○は null（除外） */
function evaluate(fit: Fit | "any"): Evaluated | null {
  if (fit === "any") return { points: 2 };
  switch (fit.fit) {
    case "best":
      return { points: 2, reason: fit.reason };
    case "ok":
      return fit.tip.trim() ? { points: 1, tip: fit.tip } : null;
    case "ng":
      return null;
  }
}

function levelOf(score: number): Level {
  if (score >= 4) return "高";
  if (score === 3) return "中";
  return "低";
}

/** requirements.md §4.2 の固定ルールで候補を決める */
export function recommend(recreations: Recreation[], conditions: Conditions): RecommendResult {
  const { participation, support, prep } = conditions;
  if (participation === undefined || support === undefined || prep === undefined) {
    return { status: "incomplete" };
  }

  const scored = recreations.flatMap((recreation, index) => {
    // 必須条件：準備時間の上限
    if (prep !== "any" && recreation.prepMinutes > prep) return [];

    const p = evaluate(participation === "any" ? "any" : recreation.participation[participation]);
    const s = evaluate(support === "any" ? "any" : recreation.support[support]);
    // 必須条件：参加方法・サポートが×（または工夫のない○）
    if (!p || !s) return [];

    const score = p.points + s.points;
    const reasons = [p.reason, s.reason, `準備${recreation.prepMinutes}分でできる`].filter(
      (r): r is string => Boolean(r),
    );
    const tips = [p.tip, s.tip].filter((t): t is string => Boolean(t));

    return [
      {
        candidate: { recreation, score, level: levelOf(score), reasons, tips },
        participationPoints: p.points,
        index,
      },
    ];
  });

  if (scored.length === 0) return { status: "empty" };

  scored.sort(
    (a, b) =>
      b.candidate.score - a.candidate.score ||
      b.participationPoints - a.participationPoints ||
      a.candidate.recreation.prepMinutes - b.candidate.recreation.prepMinutes ||
      a.index - b.index,
  );

  return {
    status: "ok",
    candidates: scored.slice(0, MAX_CANDIDATES).map((s) => s.candidate),
  };
}
