/** requirements.md §4.2 の候補データ（静的、仮の6件） */

/** 車椅子の参加者が1人以上いるときの扱い */
export type WheelchairHandling =
  | { kind: "asis" }
  | { kind: "tool"; tip: string; extraMinutes: number };

export type Recreation = {
  id: string;
  name: string;
  /** 準備時間（分）。道具の変更の追加分は含まない */
  prepMinutes: number;
  /** 同時に参加できる上限人数 */
  maxSimultaneous: number;
  /** 職員1人が対応できる支援量 */
  staffCapacity: number;
  wheelchair: WheelchairHandling;
  /** 全面介助の参加者に対応できるか */
  fullAssistOk: boolean;
  /** 理由の文言 */
  reason: string;
  /** 順番制で行うときの工夫の文言 */
  turnTip: string;
};

// 仮の公開例6件。実運用の内容に差し替える場合は開発者本人の確認後に行い、requirements.md §4.2・§4.5 も合わせて更新する。
export const recreations: Recreation[] = [
  {
    id: "chair-exercise",
    name: "椅子体操",
    prepMinutes: 5,
    maxSimultaneous: 30,
    staffCapacity: 8,
    wheelchair: { kind: "asis" },
    fullAssistOk: true,
    reason: "座ったまま全身を動かせる",
    turnTip: "グループごとに前に出てもらい、待つグループは手拍子で参加する",
  },
  {
    id: "balloon-volley",
    name: "風船バレー",
    prepMinutes: 5,
    maxSimultaneous: 10,
    staffCapacity: 6,
    wheelchair: { kind: "asis" },
    fullAssistOk: true,
    reason: "座ったままでも腕を伸ばして参加できる",
    turnTip: "1グループずつ輪になって行い、待つグループは得点係をする",
  },
  {
    id: "song",
    name: "懐メロ合唱",
    prepMinutes: 15,
    maxSimultaneous: 30,
    staffCapacity: 10,
    wheelchair: { kind: "asis" },
    fullAssistOk: true,
    reason: "聴くだけ、口ずさむだけでも参加できる",
    turnTip: "グループごとに1番ずつ歌い、待つグループは手拍子で参加する",
  },
  {
    id: "karuta",
    name: "冬のカルタ",
    prepMinutes: 15,
    maxSimultaneous: 8,
    staffCapacity: 4,
    wheelchair: { kind: "tool", tip: "机の高さを合わせ、札を手前に寄せる", extraMinutes: 5 },
    fullAssistOk: false,
    reason: "座ったまま札を取って参加できる",
    turnTip: "グループごとに交代で札を取り、待つグループは札探しを手伝う",
  },
  {
    id: "ring-toss",
    name: "輪投げ",
    prepMinutes: 15,
    maxSimultaneous: 6,
    staffCapacity: 6,
    wheelchair: { kind: "tool", tip: "的を台に載せ、投げる距離を短くする", extraMinutes: 5 },
    fullAssistOk: true,
    reason: "1人ずつ投げるので見守りやすい",
    turnTip: "グループごとに交代で投げ、待つグループは入った数を数える",
  },
  {
    id: "paper-collage",
    name: "季節の貼り絵",
    prepMinutes: 30,
    maxSimultaneous: 30,
    staffCapacity: 3,
    wheelchair: { kind: "tool", tip: "車椅子が入る高さの机を用意する", extraMinutes: 5 },
    fullAssistOk: true,
    reason: "座ったまま手先を使って作品を作れる",
    turnTip: "工程ごとにグループで交代し、待つ間に次に貼る色を選んでもらう",
  },
];
