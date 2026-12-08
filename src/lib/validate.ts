import {
  type CountField,
  type FieldKey,
  type FormState,
  type ValidInput,
  fieldLabels,
  fieldOrder,
} from "@/data/inputs";

/** エラーの表示先。項目ごと、または男女の内訳・支援別の人数のまとまり */
export type ErrorKey = FieldKey | "gender" | "support";

export type Validation = {
  /** 未入力の項目名（画面の並び順） */
  missing: string[];
  /** 範囲外・矛盾のエラー文言 */
  errors: Partial<Record<ErrorKey, string>>;
  /** 未入力もエラーもないときだけ返す */
  input?: ValidInput;
};

export const MAX_PARTICIPANTS = 30;
export const MAX_STAFF = 10;

/** "" は未入力（undefined）。整数でなければ NaN */
export function parseCount(raw: string): number | undefined {
  const s = raw.trim();
  if (s === "") return undefined;
  return /^\d+$/.test(s) ? Number(s) : Number.NaN;
}

const upperBound: Record<CountField, number> = {
  participants: MAX_PARTICIPANTS,
  male: MAX_PARTICIPANTS,
  female: MAX_PARTICIPANTS,
  wheelchair: MAX_PARTICIPANTS,
  watch: MAX_PARTICIPANTS,
  partial: MAX_PARTICIPANTS,
  full: MAX_PARTICIPANTS,
  staff: MAX_STAFF,
};

const countFields = Object.keys(upperBound) as CountField[];

export function validate(form: FormState): Validation {
  const missing = fieldOrder
    .filter((key) => (key === "ageGroup" || key === "prep" ? form[key] === undefined : form[key].trim() === ""))
    .map((key) => fieldLabels[key]);

  const errors: Validation["errors"] = {};
  const n: Partial<Record<CountField, number>> = {};

  for (const key of countFields) {
    const value = parseCount(form[key]);
    if (value === undefined) continue;
    if (Number.isNaN(value)) {
      errors[key] = "0以上の整数で入力してください";
    } else if (value > upperBound[key]) {
      errors[key] = `${upperBound[key]}人以下で入力してください`;
    } else if (key === "participants" && value === 0) {
      errors[key] = "参加人数は1人以上で入力してください";
    } else if (key === "staff" && value === 0) {
      errors[key] = "担当職員を1人以上入力してください";
    } else {
      n[key] = value;
    }
  }

  // 参加人数との関係は、参加人数が正しく入力されているときだけ確かめる
  const p = n.participants;
  if (p !== undefined) {
    if (n.wheelchair !== undefined && n.wheelchair > p) {
      errors.wheelchair = `参加人数（${p}人）以下で入力してください`;
      delete n.wheelchair;
    }
    if (n.male !== undefined && n.female !== undefined && n.male + n.female !== p) {
      errors.gender = `男性と女性の合計（${n.male + n.female}人）が参加人数（${p}人）と一致しません`;
    }
    if (n.watch !== undefined && n.partial !== undefined && n.full !== undefined) {
      const supported = n.watch + n.partial + n.full;
      if (supported > p) {
        errors.support = `支援が必要な人の合計（${supported}人）が参加人数（${p}人）を超えています`;
      }
    }
  }

  if (missing.length > 0 || Object.keys(errors).length > 0 || form.prep === undefined) {
    return { missing, errors };
  }

  return {
    missing,
    errors,
    input: {
      participants: n.participants!,
      wheelchair: n.wheelchair!,
      watch: n.watch!,
      partial: n.partial!,
      full: n.full!,
      staff: n.staff!,
      prepLimit: form.prep,
    },
  };
}
