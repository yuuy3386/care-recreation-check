"use client";

import { useState } from "react";
import {
  type Conditions,
  participationOptions,
  prepOptions,
  supportOptions,
} from "@/data/conditions";
import type { Recreation } from "@/data/recreations";
import { recommend } from "@/lib/recommend";
import { CandidateCard } from "./CandidateCard";
import { ConditionGroup } from "./ConditionGroup";

type Props = {
  recreations: Recreation[];
};

export function RecPicker({ recreations }: Props) {
  // 選択状態はページを開いている間だけ保持する（再読み込みで未選択に戻る）
  const [conditions, setConditions] = useState<Conditions>({});
  const result = recommend(recreations, conditions);

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 px-4 py-6">
      <h1 className="text-2xl font-bold">今日のレク候補</h1>

      <section aria-labelledby="conditions-heading" className="flex flex-col gap-5">
        <h2 id="conditions-heading" className="sr-only">
          条件を選ぶ
        </h2>
        <ConditionGroup
          legend="① 主な参加方法"
          name="participation"
          options={participationOptions}
          value={conditions.participation}
          onChange={(participation) => setConditions((c) => ({ ...c, participation }))}
        />
        <ConditionGroup
          legend="② 必要なサポート"
          name="support"
          options={supportOptions}
          value={conditions.support}
          onChange={(support) => setConditions((c) => ({ ...c, support }))}
        />
        <ConditionGroup
          legend="③ 準備時間"
          name="prep"
          options={prepOptions}
          value={conditions.prep}
          onChange={(prep) => setConditions((c) => ({ ...c, prep }))}
        />
      </section>

      <section aria-labelledby="candidates-heading" aria-live="polite">
        <h2 id="candidates-heading" className="mb-3 text-lg font-bold">
          おすすめのレク
        </h2>
        {result.status === "incomplete" && (
          <p className="rounded-xl bg-slate-100 px-4 py-4 text-slate-700">
            3つの条件を選ぶと候補が表示されます
          </p>
        )}
        {result.status === "empty" && (
          <p className="rounded-xl border-2 border-amber-400 bg-amber-50 px-4 py-4 text-amber-950">
            条件に合うレクがありません。準備時間を長くするか、条件を『特に条件なし』にすると候補が出る場合があります
          </p>
        )}
        {result.status === "ok" && (
          <ol className="flex flex-col gap-3">
            {result.candidates.map((candidate, i) => (
              <li key={candidate.recreation.id}>
                <CandidateCard rank={i + 1} candidate={candidate} />
              </li>
            ))}
          </ol>
        )}
      </section>
    </main>
  );
}
