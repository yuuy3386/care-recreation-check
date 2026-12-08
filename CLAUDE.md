# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## プロジェクト概要

「今日のレク候補」：介護施設のレク担当職員が、参加人数・年齢層・男女の内訳・車椅子の人数・支援別の人数・職員数・準備時間を入力すると、当日の体制で実施できるレクがおすすめ順に最大3件、実施方法（全員同時／順番制○グループ、道具の変更）・おすすめ度（高・中・低）・理由・工夫つきで表示される1画面のWebアプリ（MVP）。

仕様の正本は [requirements.md](requirements.md)。設計・実装前に必ず参照し、受け入れ条件（F-01〜F-08）と照合すること。候補データ（§4.2）、判定ルール（§4.3）、入力例（§4.5）も requirements.md が正本で、テストはそれに合わせて固定している（`recreations.test.ts` は §4.2 の表を読み取って比較する）。

技術スタックは Next.js 16（App Router, `cacheComponents` 有効）+ React 19 + TypeScript + Tailwind CSS v4、公開先は Vercel（無料枠）。Next.js のAPIは学習データと異なる可能性があるため、[AGENTS.md](AGENTS.md) のとおり `node_modules/next/dist/docs/` を確認してから書くこと。

## コマンド

```bash
npm run dev          # 開発サーバー http://localhost:3000（スマホ実機からは http://<MacのLAN IP>:3000）
npm run build        # 本番ビルド（/ は静的プリレンダリング）
npm run lint         # ESLint
npx tsc --noEmit     # 型チェック（LayoutProps 等の型が無いと言われたら先に npx next typegen）
npm test             # Vitest（jsdom + Testing Library）を全件実行
npx vitest run src/lib/recommend.test.ts   # 単一ファイル
npx vitest run -t "入力例2"                 # テスト名で絞り込み
```

`next.config.ts` の `allowedDevOrigins: ["192.168.*.*"]` は、スマホ実機から開発サーバーを開くために必要（ないと開発用JSがブロックされ、画面は出るが操作に反応しない）。

## 構成（データの流れ）

`FormState`（入力欄の文字列）→ `validate()` → `ValidInput` → `recommend()` → 候補。画面はこれを毎回導出し、結果を state に持たない。

- `src/data/inputs.ts` — 入力項目の型・選択肢・表示名。`FormState` は人数を文字列のまま持ち、`""`＝未入力、`"0"`＝0人として区別する。`ValidInput` には年齢層と男女の内訳を**含めない**（判定に使わないことを型で保証）
- `src/data/recreations.ts` — 候補6件（§4.2）。同時上限人数、職員1人の対応量、車椅子時の道具の変更（追加準備時間）、全面介助の可否、理由・順番制の工夫の文言
- `src/lib/validate.ts` — 未入力（`missing`）と範囲外・矛盾（`errors`、男女の合計は `gender`、支援の合計は `support` キー）を分けて返し、両方なしのときだけ `input` を返す
- `src/lib/summary.ts` — 入力のまとめ用。男女比（合計10の概算比「男性：女性 ≈ 4：6（5人・7人）」）、個別介助が必要な人数（一部＋全面）、担当職員数。表示専用
- `src/lib/recommend.ts` — §4.3 の判定（支援量 → 実際の準備時間 → グループ数 → 除外 → 実施方法 → おすすめ度 → 並び順 → 上位3件）。ルールの変更はここだけで行う
- `src/components/RecPicker.tsx` — `"use client"`。`NumberField`（type="number"・inputMode="numeric"、空欄は「未入力」表示、エラーは aria-invalid＋aria-describedby）、`ChoiceGroup`（sr-only の radio を label で包む）、`InputSummary`、`CandidateCard` で構成
- 候補データを差し替えると `recreations.test.ts`（§4.2 との一致）と `recommend.test.ts`（§4.5 の入力例）が影響を受ける。requirements.md と合わせて更新すること

## Claude Code 設定（.claude/）

- `hooks/post-edit-check.sh` — `src/` の .ts/.tsx を Edit/Write した後に、禁止パターン（localStorage, fetch(, textarea・`type="text"` などの自由記述欄）の grep、`tsc --noEmit`、ESLint を実行し、違反時は exit 2 で差し戻す。人数の `type="number"` は許可。
- `skills/requirements-check/` — `/requirements-check` で実装を F-01〜F-08・§4.2〜§4.5・MVPルールに照合し、根拠つきの表で報告する。
- `launch.json` — 内蔵ブラウザの `preview_start` 用（`npm run dev`, port 3000）。

## MVPの必須ルール（逸脱しないこと）

- **1画面のみ**：ルート `/` の「今日のレク候補」ページだけ。画面遷移・送信ボタン・別メニュー・長い説明文は置かない（縦スクロールは可、横スクロールは不可）。
- **静的な候補データ**：候補は `src/data/recreations.ts` に静的に持つ。外部API・外部DB・有料APIは使わない。内容の差し替えは開発者本人の確認後に行う。
- **入力は人数と選択肢のみ・個人情報なし**：自由記述欄、利用者氏名・施設情報・現場写真、メール・認証情報の入力欄、ログイン、共有、端末間同期は作らない。
- **男女比と年齢層は判定に使わない**：表示のみ。`recommend()` に渡さない。
- **空欄と0人を区別する**：空欄は未入力（「未入力の項目」に出す）、0 は入力済みの値。参加人数0・職員数0 は欄の近くのエラー（職員は「担当職員を1人以上入力してください」）。どちらも候補は出さない。
- **状態はメモリのみ**：入力はページを開いている間だけ保持する。localStorage 等に保存せず、再読み込みで未入力に戻ること。
- v1.0 / v2.0 の機能（前回入力の呼び出し、年齢層の判定への反映、4件目以降・除外理由の表示、グループ分け案、準備物チェック、レクの登録・編集など）は実装しない。

## 画面と挙動（受け入れ条件の要約）

上から「タイトル」→「参加者」「必要な支援」「体制」の入力 →「入力のまとめ」→「おすすめのレク」。

- F-01：7項目を入力。人数は空欄で始まり、0 と区別。年齢層・準備時間は選択式。
- F-02：未入力があれば「未入力の項目：…」、範囲外・矛盾は欄の近くに文字で示し、どちらかがある間は候補を出さない。
- F-03：入力のまとめに、男女比「男性：女性 ≈ ○：○（○人・○人）」（合計10の概算比）、「個別介助が必要 ○人（一部○人・全面○人）」、「担当職員 ○人」を自動表示。順位には影響しない。
- F-04：準備時間超過（道具の変更の追加分を含む）、全面介助に非対応、4グループ以上 は除外（職員0人は F-02 の入力エラー）。
- F-05：「全員同時」か「順番制（○グループ）」、道具の変更の有無、順番制なら「全員同時に行うには職員○人が必要」を表示。
- F-06：最大3件。入力例1（職員1・5分）は椅子体操のみ（順番制3グループ・中）、入力例2（職員3・30分）は懐メロ合唱・椅子体操（全員同時・高）、風船バレー（順番制2グループ・中）。
- F-07：おすすめ度は色と文字。全候補に理由、順番制・道具の変更があれば工夫（「低」は2つ）。
- F-08：0件なら「条件に合うレクがありません」。

## 非機能要件

- スマホ縦向きで横スクロールなし。数字欄・選択肢のタップ領域は高さ48px。
- 各まとまりは group（legend 名）として読み上げ、キーボードで操作可能。候補エリアは `aria-live="polite"`。おすすめ度・実施方法・エラー・該当なしは文字で伝える。

## 開発の進め方

- Plan Mode で requirements.md を参照して設計と確認手順を提示し、開発者本人の承認後に実装する。
- 動作確認は、iPhone 相当の縦画面（375×812、localhost と LAN IP の両方）と Mac のブラウザ（デスクトップ幅）で §4.5 の入力例を実際に入力して行い、その後コミットする。
- Skills・Hooks・MCP を使った内容と結果は、開発記事用に `docs/dev-notes.md` に記録する。
- 公開時の提出物：Vercel の公開URL、公開GitHubリポジトリ（READMEに操作画面のスクリーンショットと技術スタック）、開発記事。
