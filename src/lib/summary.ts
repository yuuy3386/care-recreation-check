import type { FormState } from "@/data/inputs";
import { MAX_STAFF, parseCount } from "./validate";

function valid(raw: string): number | undefined {
  const v = parseCount(raw);
  return v === undefined || Number.isNaN(v) ? undefined : v;
}

export type GenderRatio = {
  /** 合計10の概算比（男性） */
  male: number;
  /** 合計10の概算比（女性）＝ 10 − 男性 */
  female: number;
  maleCount: number;
  femaleCount: number;
};

/** 男女比（合計10の概算比）。男性の比を四捨五入し、女性は残り。順位の判定には使わない */
export function genderRatio(form: FormState): GenderRatio | null {
  const male = valid(form.male);
  const female = valid(form.female);
  if (male === undefined || female === undefined || male + female === 0) return null;
  const maleRatio = Math.round((male / (male + female)) * 10);
  return { male: maleRatio, female: 10 - maleRatio, maleCount: male, femaleCount: female };
}

/** 「男性：女性 ≈ 4：6（5人・7人）」 */
export function formatGenderRatio(r: GenderRatio): string {
  return `男性：女性 ≈ ${r.male}：${r.female}（${r.maleCount}人・${r.femaleCount}人）`;
}

/** 個別介助が必要な人数（一部介助＋全面介助）。どちらかが未入力・不正なら null */
export function individualCare(form: FormState): { total: number; partial: number; full: number } | null {
  const partial = valid(form.partial);
  const full = valid(form.full);
  if (partial === undefined || full === undefined) return null;
  return { total: partial + full, partial, full };
}

/** 担当職員の人数。未入力・不正・範囲外（0人や11人以上）なら null */
export function staffCount(form: FormState): number | null {
  const staff = valid(form.staff);
  return staff === undefined || staff < 1 || staff > MAX_STAFF ? null : staff;
}
