# 介護レクの準備チェック

介護施設のレク担当職員が、レク開始前にスマホで準備物を確認し、揃ったかをひと目で把握するための1画面チェックリストです（MVP）。

- 公開例：「冬のカルタ」— 読み札・取り札・机
- 行をタップしてチェック／解除。残り件数が表示され、全件で「準備完了」になります。
- チェック状態はページを開いている間だけ保持し、再読み込みでリセットされます。
- 個人情報・ログイン・外部APIはありません。

<!-- TODO: 操作画面のスクリーンショット（全件チェック前後）と Vercel の公開URLを追加 -->

## 技術スタック

- Next.js 16（App Router）/ React 19 / TypeScript
- Tailwind CSS v4
- Vitest + Testing Library（受け入れ条件 F-01〜F-03 のテスト）
- Vercel（ホスティング）

## 開発

```bash
npm install
npm run dev
```

```bash
npm test
```

要件は [requirements.md](requirements.md) を参照してください。
