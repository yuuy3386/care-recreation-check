import type { FormState } from "@/data/inputs";
import { parseCount } from "./validate";

function valid(raw: string): number | undefined {
  const v = parseCount(raw);
  return v === undefined || Number.isNaN(v) ? undefined : v;
}

/** 男女比（%）。整数に四捨五入し、合計を100%にする。順位の判定には使わない */
export function genderRatio(form: FormState): { male: number; female: number } | null {
  const male = valid(form.male);
  const female = valid(form.female);
  if (male === undefined || female === undefined || male + female === 0) return null;
  const malePct = Math.round((male / (male + female)) * 100);
  return { male: malePct, female: 100 - malePct };
}

/** 支援なしの人数（参加人数 − 支援が必要な人の合計）。計算できないときは null */
export function unsupportedCount(form: FormState): number | null {
  const p = valid(form.participants);
  const counts = [form.watch, form.partial, form.full].map(valid);
  if (p === undefined || p === 0 || counts.some((c) => c === undefined)) return null;
  const rest = p - (counts as number[]).reduce((a, b) => a + b, 0);
  return rest >= 0 ? rest : null;
}
