"use client";

import { useState } from "react";
import type { Recreation } from "@/data/recreation";
import { progressLabel } from "@/lib/progress";

type Props = {
  recreation: Recreation;
};

export function PrepChecklist({ recreation }: Props) {
  // チェック状態はページを開いている間だけ保持する（再読み込みで全項目未チェックに戻る）
  const [checked, setChecked] = useState<ReadonlySet<string>>(() => new Set());

  const remaining = recreation.items.length - checked.size;
  const isComplete = remaining === 0;

  function toggle(id: string) {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-5 px-4 py-8">
      <h1 className="text-2xl font-bold">{recreation.name}</h1>

      <section aria-labelledby="progress-heading">
        <h2 id="progress-heading" className="mb-2 text-sm font-semibold text-slate-600">
          現在の準備状況
        </h2>
        <p
          role="status"
          aria-live="polite"
          className={`rounded-xl border-2 px-4 py-4 text-center text-2xl font-bold ${
            isComplete
              ? "border-emerald-600 bg-emerald-600 text-white"
              : "border-amber-400 bg-amber-50 text-amber-900"
          }`}
        >
          {progressLabel(remaining)}
        </p>
      </section>

      <section aria-labelledby="checklist-heading">
        <h2 id="checklist-heading" className="mb-2 text-sm font-semibold text-slate-600">
          準備物チェックリスト
        </h2>
        <ul className="flex flex-col gap-3">
          {recreation.items.map((item) => {
            const isChecked = checked.has(item.id);
            return (
              <li key={item.id}>
                <label
                  className={`flex min-h-14 cursor-pointer items-center gap-4 rounded-xl border-2 px-4 py-3 text-xl transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-blue-600 ${
                    isChecked
                      ? "border-emerald-600 bg-emerald-50 text-emerald-900"
                      : "border-slate-300 bg-white text-slate-900"
                  }`}
                >
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={isChecked}
                    onChange={() => toggle(item.id)}
                    aria-labelledby={`item-${item.id}`}
                  />
                  <span
                    aria-hidden="true"
                    className={`flex size-8 shrink-0 items-center justify-center rounded-md border-2 text-lg font-bold ${
                      isChecked
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : "border-slate-400 bg-white text-transparent"
                    }`}
                  >
                    ✓
                  </span>
                  <span id={`item-${item.id}`} className="flex-1 font-medium">
                    {item.label}
                  </span>
                  {/* チェック状態はcheckbox自体が読み上げるため、ここは視覚用の補助表示 */}
                  <span aria-hidden="true" className="text-sm text-slate-600">{isChecked ? "確認済み" : "未確認"}</span>
                </label>
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
