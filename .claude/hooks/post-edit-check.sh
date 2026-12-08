#!/bin/bash
# PostToolUse hook: src/ 配下の編集後に型・Lint・MVPルール違反を検査する。
# 問題があれば exit 2 で Claude に差し戻す（stderr の内容が Claude に渡る）。

input=$(cat)
file=$(printf '%s' "$input" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{process.stdout.write(JSON.parse(s).tool_input?.file_path??"")}catch{}})')

case "$file" in
  */src/*.ts|*/src/*.tsx) ;;
  *) exit 0 ;;
esac

cd "$CLAUDE_PROJECT_DIR" || exit 0
errors=""

# MVPルール: 永続化・外部通信・自由記述欄（氏名など個人情報の入力につながる）を作らない（テストファイルは除外）
# 入力は人数（type="number"）と選択肢（radio）のみ許可
case "$file" in
  *.test.ts|*.test.tsx) ;;
  *)
    hits=$(grep -nE 'localStorage|sessionStorage|indexedDB|fetch\(|<textarea|contentEditable|type="(text|email|password|tel|search|file)"' "$file")
    if [ -n "$hits" ]; then
      errors+="[MVPルール違反] 永続化・外部通信・自由記述欄は禁止です。入力は人数（number）と選択肢（radio）のみ (CLAUDE.md):\n$hits\n\n"
    fi
    ;;
esac

if ! tsc_out=$(npx --no-install tsc --noEmit 2>&1); then
  errors+="[型エラー] tsc --noEmit:\n$tsc_out\n\n"
fi

if ! lint_out=$(npx --no-install eslint "$file" 2>&1); then
  errors+="[Lintエラー] eslint $file:\n$lint_out\n\n"
fi

if [ -n "$errors" ]; then
  printf "%b" "$errors" >&2
  exit 2
fi
exit 0
