export type PrepItem = {
  id: string;
  label: string;
};

export type Recreation = {
  name: string;
  items: PrepItem[];
};

// MVPは固定の公開例。実運用の内容に差し替える場合は開発者本人の確認後に行う。
export const recreation: Recreation = {
  name: "冬のカルタ",
  items: [
    { id: "yomifuda", label: "読み札" },
    { id: "torifuda", label: "取り札" },
    { id: "tsukue", label: "机" },
  ],
};
