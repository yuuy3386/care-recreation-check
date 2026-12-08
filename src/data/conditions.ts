export type Participation = "sit" | "stand" | "watch";
export type Support = "light" | "watch" | "heavy";
export type PrepLimit = 5 | 15 | 30;
export type NoCondition = "any";

/** 3問の回答。未選択の問は undefined */
export type Conditions = {
  participation?: Participation | NoCondition;
  support?: Support | NoCondition;
  prep?: PrepLimit | NoCondition;
};

export type Option<T> = { value: T; label: string };

export const participationOptions: Option<Participation | NoCondition>[] = [
  { value: "sit", label: "座って参加" },
  { value: "stand", label: "立って動ける" },
  { value: "watch", label: "見る・聞く中心" },
  { value: "any", label: "特に条件なし" },
];

export const supportOptions: Option<Support | NoCondition>[] = [
  { value: "light", label: "少なめ" },
  { value: "watch", label: "見守り・声かけ" },
  { value: "heavy", label: "手厚い" },
  { value: "any", label: "特に条件なし" },
];

export const prepOptions: Option<PrepLimit | NoCondition>[] = [
  { value: 5, label: "5分以内" },
  { value: 15, label: "15分以内" },
  { value: 30, label: "30分以内" },
  { value: "any", label: "特に条件なし" },
];
