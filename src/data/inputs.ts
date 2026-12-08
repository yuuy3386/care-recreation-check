/** requirements.md §4.1 の入力項目 */

export type AgeGroup = "60s" | "70s" | "80s" | "90s" | "mixed";
export type PrepLimit = 5 | 15 | 30;

export type Option<T> = { value: T; label: string };

export const ageGroupOptions: Option<AgeGroup>[] = [
  { value: "60s", label: "60代中心" },
  { value: "70s", label: "70代中心" },
  { value: "80s", label: "80代中心" },
  { value: "90s", label: "90代以上中心" },
  { value: "mixed", label: "幅広い" },
];

export const prepOptions: Option<PrepLimit>[] = [
  { value: 5, label: "5分以内" },
  { value: 15, label: "15分以内" },
  { value: 30, label: "30分以内" },
];

/** 人数を入力する項目 */
export type CountField =
  | "participants"
  | "male"
  | "female"
  | "wheelchair"
  | "watch"
  | "partial"
  | "full"
  | "staff";

/**
 * 画面の入力状態。人数は入力欄の文字列のまま持ち、
 * "" を未入力、"0" を入力済みの0人として区別する。
 */
export type FormState = Record<CountField, string> & {
  ageGroup?: AgeGroup;
  prep?: PrepLimit;
};

export const emptyForm: FormState = {
  participants: "",
  male: "",
  female: "",
  wheelchair: "",
  watch: "",
  partial: "",
  full: "",
  staff: "",
  ageGroup: undefined,
  prep: undefined,
};

export type FieldKey = CountField | "ageGroup" | "prep";

/** 未入力の案内やエラー表示に使う項目名（画面の並び順） */
export const fieldLabels: Record<FieldKey, string> = {
  participants: "参加人数",
  ageGroup: "年齢層",
  male: "男性の人数",
  female: "女性の人数",
  wheelchair: "車椅子で参加する人数",
  watch: "見守り・声かけ",
  partial: "一部介助",
  full: "全面介助",
  staff: "職員数",
  prep: "準備時間",
};

export const fieldOrder = Object.keys(fieldLabels) as FieldKey[];

/** 判定（recommend）に渡す、検証済みの値。年齢層と男女の内訳は含めない（判定に使わない） */
export type ValidInput = {
  participants: number;
  wheelchair: number;
  watch: number;
  partial: number;
  full: number;
  staff: number;
  prepLimit: PrepLimit;
};
