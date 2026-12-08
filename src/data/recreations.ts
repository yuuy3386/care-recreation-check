import type { Participation, Support } from "./conditions";

/**
 * 条件との相性（requirements.md §4.1）
 * best = ◎ そのまま実施しやすい（理由の文言を持つ）
 * ok   = ○ 工夫すれば実施できる（工夫の文言が必須）
 * ng   = × 実施が難しい
 */
export type Fit = { fit: "best"; reason: string } | { fit: "ok"; tip: string } | { fit: "ng" };

export type Recreation = {
  id: string;
  name: string;
  prepMinutes: number;
  participation: Record<Participation, Fit>;
  support: Record<Support, Fit>;
};

// 仮の公開例6件。実運用の内容に差し替える場合は開発者本人の確認後に行う。
export const recreations: Recreation[] = [
  {
    id: "chair-exercise",
    name: "椅子体操",
    prepMinutes: 5,
    participation: {
      sit: { fit: "best", reason: "座ったまま全身を動かせる" },
      stand: { fit: "ok", tip: "立てる方は椅子の背につかまり、立った姿勢の動きを加える" },
      watch: { fit: "ok", tip: "見てまねるだけでも参加になると伝え、手拍子から始める" },
    },
    support: {
      light: { fit: "best", reason: "職員の見本に合わせるだけで進められる" },
      watch: { fit: "best", reason: "正面から全員の様子を見ながら進められる" },
      heavy: { fit: "best", reason: "職員が隣で一緒に動けば無理なく参加できる" },
    },
  },
  {
    id: "balloon-volley",
    name: "風船バレー",
    prepMinutes: 5,
    participation: {
      sit: { fit: "best", reason: "座ったまま腕を伸ばして参加できる" },
      stand: { fit: "best", reason: "体を大きく使って楽しめる" },
      watch: { fit: "ng" },
    },
    support: {
      light: { fit: "ok", tip: "最初に打つ順番と方向を決め、声かけを少なくする" },
      watch: { fit: "ok", tip: "風船を打つ方向を決め、職員は全体が見える位置に立つ" },
      heavy: { fit: "ok", tip: "職員が隣で手を添え、風船をゆっくり送る" },
    },
  },
  {
    id: "song",
    name: "懐メロ合唱",
    prepMinutes: 5,
    participation: {
      sit: { fit: "ok", tip: "声を出しやすいよう、背もたれから少し離れた姿勢を声かけする" },
      stand: { fit: "ng" },
      watch: { fit: "best", reason: "聴くだけ、口ずさむだけでも参加できる" },
    },
    support: {
      light: { fit: "best", reason: "歌詞カードと音源があれば職員1人で進められる" },
      watch: { fit: "best", reason: "歌いながら全員の表情を見渡せる" },
      heavy: { fit: "best", reason: "職員が隣で一緒に歌えば無理なく参加できる" },
    },
  },
  {
    id: "karuta",
    name: "冬のカルタ",
    prepMinutes: 15,
    participation: {
      sit: { fit: "best", reason: "座ったまま札を取って参加できる" },
      stand: { fit: "ng" },
      watch: { fit: "ok", tip: "読み手役や、札を見つけて知らせる役で参加してもらう" },
    },
    support: {
      light: { fit: "best", reason: "読み手1人で進められる" },
      watch: { fit: "ok", tip: "職員が近くで取り札の位置を声かけする" },
      heavy: { fit: "ng" },
    },
  },
  {
    id: "ring-toss",
    name: "輪投げ",
    prepMinutes: 15,
    participation: {
      sit: { fit: "ok", tip: "座って投げる方は的を近くに置き、距離を短くする" },
      stand: { fit: "best", reason: "立って体を動かし、投げる動作を楽しめる" },
      watch: { fit: "ng" },
    },
    support: {
      light: { fit: "best", reason: "順番に投げるだけなので説明が短く済む" },
      watch: { fit: "best", reason: "1人ずつ投げるので見守りやすい" },
      heavy: { fit: "ok", tip: "職員が輪を手渡し、投げる方向を一緒に確かめる" },
    },
  },
  {
    id: "paper-collage",
    name: "季節の貼り絵",
    prepMinutes: 30,
    participation: {
      sit: { fit: "best", reason: "座ったまま手先を使って作品を作れる" },
      stand: { fit: "ng" },
      watch: { fit: "ng" },
    },
    support: {
      light: { fit: "ok", tip: "下絵と貼る紙を1人分ずつ用意しておく" },
      watch: { fit: "ok", tip: "工程を2〜3段階に分け、段階ごとに声をかける" },
      heavy: { fit: "best", reason: "職員が隣で手を添えながら一緒に作れる" },
    },
  },
];
