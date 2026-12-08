# 開発メモ（記事用の素材）

## 2026-12-08 MVP実装

### 進め方
1. `/init` で CLAUDE.md を生成し、1画面・固定3項目・個人情報なしのルールを追記
2. Plan Mode で requirements.md を読ませ、画面構成・状態管理・確認手順・Skills/Hooks/MCPの使いどころを計画 → 承認後に実装

### Hooks（編集後の検査）
- `.claude/settings.json` の PostToolUse（Edit|Write）で `.claude/hooks/post-edit-check.sh` を実行。
- 内容：禁止パターン（localStorage / fetch( / email・password入力）の grep、`tsc --noEmit`、ESLint。違反時は exit 2 で Claude に差し戻す。
- 結果：わざと `localStorage` を使うファイルを書かせたところ、Hookが「[MVPルール違反]」と該当行を返して差し戻した。通常の実装編集では指摘なし。

### Skills（要件との照合）
- `.claude/skills/requirements-check/SKILL.md` を作成し、`/requirements-check` を実行。
- 結果：F-01〜F-03、MVPルール、非機能要件の10項目すべて OK（テスト 6 passed）。要目視は「実機iPhoneでの見え方」1件。

### MCP（ブラウザ確認）
- 内蔵ブラウザ（Claude_Browser MCP）で `npm run dev` を開き、375×812 と 1280×800 で確認。
- 結果：横スクロールなし（scrollWidth = clientWidth = 375）、行の高さ 60px、残り3件 → 残り1件 → 準備完了 → 残り1件 の遷移、Tab+Space での操作、再読み込みでのリセット、コンソールエラーなしを確認。
- 気づき：ブラウザツールのアクセシビリティツリーで checkbox 名が "on"（value 属性）と表示されたため、`aria-labelledby` で項目名を明示的に紐付けた。

### つまずいた点と対応
- `create-next-app` は既存ファイル（CLAUDE.md, requirements.md）があるフォルダで中断する → 別フォルダで生成して移動。
- `@testing-library/jest-dom` 最新版が Vitest 5 を要求し、Vitest 5 は `@types/node` 22 以上が必要 → `@types/node` を ^24 に上げて解決。
- `tsc --noEmit` で `LayoutProps` が見つからない → Next.js の型生成が必要。`npx next typegen` で解決。
- 作成直後の Skill は同じセッションですぐには呼べず、少し後に認識された。
- 「動かない」：スマホなどから `http://192.168.x.x:3000` で開発サーバーを開くと、画面は表示されるがタップしても残り件数が変わらなかった。サーバーログに `Blocked cross-origin request to Next.js dev resource` と出ており、Next.js 16 が localhost 以外からの開発用JSをブロックしてReactが起動していなかった。`next.config.ts` に `allowedDevOrigins: ["192.168.*.*"]` を追加して解決（開発時のみ、本番には影響なし）。localhost だけで確認していたため最初は見落とした。

## 2026-12-08 企画変更：「今日のレク候補」

### 進め方
1. 新企画の T-04〜T-06 見直し案をチャットで提示 → 確認後に requirements.md を更新（「特に条件なし」、「低」の扱い、0件表示、入力例2パターン）
2. Plan Mode で実装計画（画面構成、除外と順位のルール、入力例の期待結果、0件のテスト方法、旧企画ドキュメントの更新）を提示 → 承認後に実装

### 設計のポイント
- 順位ロジックは純関数 `recommend()` に集約し、要件 §4.4 の入力例をそのままテストの期待値にした。
- 「○なら工夫の文言が必須」を TypeScript の型（`Fit`）で表現し、データ入力ミスを型チェックで防ぐ。
- 現データでは0件が起きないため、0件はテスト用データで確認。全64通りの組み合わせで0件にならないことをテストで記録し、データ差し替え時に気付けるようにした。

### Hooks
- 禁止パターンに自由入力（textarea、type="text"/"number" 等）を追加。`<input type="number" />` を書いたファイルで差し戻されることを確認。

### Skills
- `/requirements-check` のチェック項目を F-01〜F-07・相性表・入力ルールに更新して実行。15項目すべて OK、要目視2件（実機での見え方、候補が画面下にありスクロールが必要）。
- 相性表が requirements.md の表と1マスずつ一致するかを、一時的な比較テストで確認した。

### MCP（ブラウザ確認）
- 375×812 で選択肢のラベルが「見る・聞く中／心」と折り返していた → 余白を詰めて1行・高さ48pxに。
- パターン1・2をタップで操作し、要件どおりの順位・おすすめ度・理由・工夫を確認。LAN IP 経由でも、キーボード操作（Tab・Space・矢印）で動作。再読み込みで未選択に戻る。デスクトップ幅でも確認。

### つまずいた点
- Vitest を `--root /` で動かしたら全ファイルを走査して終わらなかった → プロジェクト内に一時テストを置いて実行。
