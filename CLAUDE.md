# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## プロジェクト概要

介護施設のレク担当職員が、レク開始前にスマホで準備物をチェックする1画面のWebアプリ（MVP）。仕様の正本は [requirements.md](requirements.md)。設計・実装前に必ず参照し、受け入れ条件（F-01〜F-03）と照合すること。

技術スタックは Next.js 16（App Router, `cacheComponents` 有効）+ React 19 + TypeScript + Tailwind CSS v4、公開先は Vercel（無料枠）。Next.js のAPIは学習データと異なる可能性があるため、[AGENTS.md](AGENTS.md) のとおり `node_modules/next/dist/docs/` を確認してから書くこと。

## コマンド

```bash
npm run dev          # 開発サーバー http://localhost:3000
npm run build        # 本番ビルド（/ は静的プリレンダリング）
npm run lint         # ESLint
npx tsc --noEmit     # 型チェック（LayoutProps 等の型が無いと言われたら先に npx next typegen）
npm test             # Vitest（jsdom + Testing Library）を全件実行
npx vitest run src/components/PrepChecklist.test.tsx   # 単一ファイル
npx vitest run -t "F-03"                               # テスト名で絞り込み
```

## 構成

- `src/data/recreation.ts` — レク名と準備物の静的データ（唯一のデータ源）
- `src/lib/progress.ts` — 残り件数 → 「残りN件」/「準備完了」の表示文言（純関数）
- `src/components/PrepChecklist.tsx` — `"use client"`。チェック済みIDの `Set` を `useState` で持ち、残り件数は state から導出する（別 state にしない）
- `src/app/page.tsx` — サーバーコンポーネント。データを `PrepChecklist` に渡すだけ
- 各行は `<label>` で `sr-only` の本物の checkbox を包み、`aria-labelledby` で項目名を読み上げ名にしている。見た目の ✓ と「確認済み/未確認」は `aria-hidden`。

## Claude Code 設定（.claude/）

- `hooks/post-edit-check.sh` — `src/` の .ts/.tsx を Edit/Write した後に、禁止パターン（localStorage, fetch(, email/password 入力）の grep、`tsc --noEmit`、ESLint を実行し、違反時は exit 2 で差し戻す。
- `skills/requirements-check/` — `/requirements-check` で実装を F-01〜F-03・MVPルールに照合し、根拠つきの表で報告する。
- `launch.json` — 内蔵ブラウザの `preview_start` 用（`npm run dev`, port 3000）。

## MVPの必須ルール（逸脱しないこと）

- **1画面のみ**：ルート `/` の「準備チェック」ページだけ。画面遷移・別メニュー・長い説明文は置かない。
- **固定3項目**：レク名「冬のカルタ」、準備物「読み札」「取り札」「机」。静的データで持ち、外部API・外部DB・有料APIは使わない。例の差し替えは開発者本人の確認後に行う。
- **個人情報なし**：利用者氏名・施設情報・現場写真を扱わない。メール・認証情報の入力欄、ログイン、共有、端末間同期は作らない。
- **状態はメモリのみ**：チェック状態はページを開いている間だけ保持する（React state）。localStorage等に保存せず、再読み込みで全項目が未チェックに戻ること。
- v1.0 / v2.0 の機能（レク選択、リセット、編集、数量など）は実装しない。

## 画面と挙動（受け入れ条件）

上から「レク名」→「現在の準備状況」→「チェックリスト」の順に並べる。

- F-01：初回表示でレク名と3項目が見え、すべて未チェック。
- F-02：行全体をタップしてチェック／解除できる。チェック済みは色とチェックマークの両方で区別する。
- F-03：進捗表示は初回「残り3件」→ 2件チェックで「残り1件」→ 全件で「準備完了」→ 1件解除で「残り1件」に戻る。画面遷移せずチェック操作に連動する。

## 非機能要件

- スマホ縦向きで横スクロールなし。3項目と進捗を1画面で見渡せること。
- 各項目に読み上げ可能なラベルを付け、キーボードでも操作可能にする（ネイティブのcheckbox/label、またはrole・aria属性を適切に使う）。完了状態は色だけでなく文字で伝える。

## 開発の進め方

- Plan Mode で requirements.md を参照して設計と確認手順を提示し、開発者本人の承認後に実装する。
- 動作確認は、全件チェックの前後を iPhone 相当の縦画面と Mac のブラウザ（デスクトップ幅）の両方で行い、その後コミットする。
- Skills・Hooks・MCP を各1回使う想定（要件との照合、編集後の検査、ブラウザ確認が候補）。実際に使った機能と結果は開発記事用に記録する。
- 公開時の提出物：Vercel の公開URL、公開GitHubリポジトリ（READMEに操作画面のスクリーンショットと技術スタック）、開発記事。
