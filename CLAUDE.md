# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## プロジェクト概要

「今日のレク候補」：介護施設のレク担当職員が、当日の参加者の参加方法・必要なサポート・準備時間を選ぶと、おすすめ順に最大3件のレクが、おすすめ度（高・中・低）・理由・実施時の工夫つきで表示される1画面のWebアプリ（MVP）。仕様の正本は [requirements.md](requirements.md)。設計・実装前に必ず参照し、受け入れ条件（F-01〜F-07）と照合すること。順位の決め方（§4.2）と入力例（§4.4）も requirements.md が正本で、テストはそれに合わせて固定している。

技術スタックは Next.js 16（App Router, `cacheComponents` 有効）+ React 19 + TypeScript + Tailwind CSS v4、公開先は Vercel（無料枠）。Next.js のAPIは学習データと異なる可能性があるため、[AGENTS.md](AGENTS.md) のとおり `node_modules/next/dist/docs/` を確認してから書くこと。

## コマンド

```bash
npm run dev          # 開発サーバー http://localhost:3000（スマホ実機からは http://<MacのLAN IP>:3000）
npm run build        # 本番ビルド（/ は静的プリレンダリング）
npm run lint         # ESLint
npx tsc --noEmit     # 型チェック（LayoutProps 等の型が無いと言われたら先に npx next typegen）
npm test             # Vitest（jsdom + Testing Library）を全件実行
npx vitest run src/lib/recommend.test.ts   # 単一ファイル
npx vitest run -t "パターン2"               # テスト名で絞り込み
```

`next.config.ts` の `allowedDevOrigins: ["192.168.*.*"]` は、スマホ実機から開発サーバーを開くために必要（ないと開発用JSがブロックされ、画面は出るが操作に反応しない）。

## 構成

- `src/data/conditions.ts` — 3問の選択肢（「特に条件なし」＝`"any"` を含む）と `Conditions` 型
- `src/data/recreations.ts` — 候補6件と相性表（requirements.md §4.1）。`Fit` 型で ◎=`best`（reason 必須）/ ○=`ok`（tip 必須）/ ×=`ng` を表す
- `src/lib/recommend.ts` — `recommend(recreations, conditions)` 純関数。§4.2 のルール（必須条件で除外 → 点数 → おすすめ度 → 同点時の並び → 上位3件）を実装し、`incomplete` / `empty` / `ok` を返す。ロジックの変更はここだけで行う
- `src/components/RecPicker.tsx` — `"use client"`。選択状態だけを `useState` で持ち、結果は毎回 `recommend()` から導出する（結果を state にしない）。`recreations` を props で受け取るので、テストでは別データ（0件ケース等）を渡せる
- `ConditionGroup.tsx`（fieldset＋legend、`sr-only` の本物の radio を label で包む）/ `CandidateCard.tsx`（候補カード）
- 候補データを差し替えると `recommend.test.ts` のパターン1・2の期待値と「全64通りで0件なし」テストが影響を受ける。requirements.md §4.4 と合わせて更新すること

## Claude Code 設定（.claude/）

- `hooks/post-edit-check.sh` — `src/` の .ts/.tsx を Edit/Write した後に、禁止パターン（localStorage, fetch(, textarea・text/number/email/password などの自由入力）の grep、`tsc --noEmit`、ESLint を実行し、違反時は exit 2 で差し戻す。
- `skills/requirements-check/` — `/requirements-check` で実装を F-01〜F-07・相性表・MVPルールに照合し、根拠つきの表で報告する。
- `launch.json` — 内蔵ブラウザの `preview_start` 用（`npm run dev`, port 3000）。

## MVPの必須ルール（逸脱しないこと）

- **1画面のみ**：ルート `/` の「今日のレク候補」ページだけ。画面遷移・送信ボタン・別メニュー・長い説明文は置かない（縦スクロールは可、横スクロールは不可）。
- **静的な候補データ**：候補と相性表は `src/data/recreations.ts` に静的に持つ。外部API・外部DB・有料APIは使わない。内容の差し替えは開発者本人の確認後に行う。
- **選択式入力のみ・個人情報なし**：入力は radio の選択のみ。自由入力、人数・割合の入力、利用者氏名・施設情報・現場写真、メール・認証情報の入力欄、ログイン、共有、端末間同期は作らない。
- **状態はメモリのみ**：選択状態はページを開いている間だけ保持する。localStorage 等に保存せず、再読み込みで未選択に戻ること。
- v1.0 / v2.0 の機能（条件の記憶、4件目以降の表示、比較、準備物チェック、レクの登録・編集など）は実装しない。

## 画面と挙動（受け入れ条件の要約）

上から「タイトル」→「条件選択（3問×4択）」→「おすすめのレク」。

- F-01：3問×4択を1タップで選べ、選び直せる。選択中は色と ✓。初回は全未選択。
- F-02：3問そろうまで候補を出さず「3つの条件を選ぶと候補が表示されます」と表示。
- F-03：準備時間超過・参加方法×・サポート×・工夫のない○ は除外。
- F-04：§4.2 のルールで最大3件。パターン1（座って／見守り／5分以内）は椅子体操・風船バレー・懐メロ合唱、パターン2（見る・聞く／見守り／15分以内）は懐メロ合唱・椅子体操・冬のカルタ（低）。
- F-05：おすすめ度は色と「おすすめ度：高」などの文字の両方で示す。
- F-06：全候補に理由、○の軸ごとに工夫。「低」は理由と工夫2つ。
- F-07：0件なら該当なしメッセージ。現データでは0件にならないため、テスト用データで確認する。

## 非機能要件

- スマホ縦向きで横スクロールなし。選択肢のタップ領域は高さ48px以上。
- 各問は group（legend 名）として読み上げ、キーボード（Tab・矢印キー）で操作可能にする。候補エリアは `aria-live="polite"` で更新を伝える。おすすめ度と該当なしは文字で伝える。

## 開発の進め方

- Plan Mode で requirements.md を参照して設計と確認手順を提示し、開発者本人の承認後に実装する。
- 動作確認は、iPhone 相当の縦画面（375×812、localhost と LAN IP の両方）と Mac のブラウザ（デスクトップ幅）で、パターン1・2を操作して行い、その後コミットする。
- Skills・Hooks・MCP を使った内容と結果は、開発記事用に `docs/dev-notes.md` に記録する。
- 公開時の提出物：Vercel の公開URL、公開GitHubリポジトリ（READMEに操作画面のスクリーンショットと技術スタック）、開発記事。
