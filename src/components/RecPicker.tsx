"use client";

import { useState } from "react";
import {
  type CountField,
  type FormState,
  ageGroupOptions,
  emptyForm,
  fieldLabels,
  prepOptions,
} from "@/data/inputs";
import type { Recreation } from "@/data/recreations";
import { recommend } from "@/lib/recommend";
import { genderRatio, unsupportedCount } from "@/lib/summary";
import { validate } from "@/lib/validate";
import { CandidateCard } from "./CandidateCard";
import { ChoiceGroup } from "./ChoiceGroup";
import { InputSummary } from "./InputSummary";
import { NumberField } from "./NumberField";

type Props = {
  recreations: Recreation[];
};

const sectionClass = "flex flex-col gap-3 rounded-2xl border-2 border-slate-200 bg-white px-3 py-4";
const sectionLegendClass = "float-left mb-1 w-full text-lg font-bold";
const groupErrorClass = "mt-1 text-sm font-bold text-red-700";

export function RecPicker({ recreations }: Props) {
  // 入力はページを開いている間だけ保持する（再読み込みで未入力に戻る）
  const [form, setForm] = useState<FormState>(emptyForm);
  const { missing, errors, input } = validate(form);
  const result = input ? recommend(recreations, input) : undefined;

  const count = (key: CountField, max: number, extra?: { groupInvalid?: boolean; groupErrorId?: string }) => (
    <NumberField
      id={`field-${key}`}
      label={fieldLabels[key]}
      value={form[key]}
      onChange={(value) => setForm((f) => ({ ...f, [key]: value }))}
      max={max}
      error={errors[key]}
      {...extra}
    />
  );

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-5 px-4 py-6">
      <h1 className="text-2xl font-bold">今日のレク候補</h1>

      <fieldset className={sectionClass}>
        <legend className={sectionLegendClass}>参加者</legend>
        {count("participants", 30)}
        <ChoiceGroup
          legend="年齢層"
          name="ageGroup"
          options={ageGroupOptions}
          value={form.ageGroup}
          onChange={(ageGroup) => setForm((f) => ({ ...f, ageGroup }))}
        />
        <fieldset aria-describedby={errors.gender ? "gender-error" : undefined}>
          <legend className="text-base font-bold">男女の内訳</legend>
          {count("male", 30, { groupInvalid: Boolean(errors.gender), groupErrorId: "gender-error" })}
          {count("female", 30, { groupInvalid: Boolean(errors.gender), groupErrorId: "gender-error" })}
          {errors.gender && (
            <p id="gender-error" className={groupErrorClass}>
              {errors.gender}
            </p>
          )}
        </fieldset>
        {count("wheelchair", 30)}
      </fieldset>

      <fieldset className={sectionClass} aria-describedby={errors.support ? "support-error" : undefined}>
        <legend className={sectionLegendClass}>必要な支援</legend>
        <p className="text-sm text-slate-600">
          レク中に支援が必要な人数を入力します。車椅子の方も、支援が必要ならここに数えます。
        </p>
        {count("watch", 30, { groupInvalid: Boolean(errors.support), groupErrorId: "support-error" })}
        {count("partial", 30, { groupInvalid: Boolean(errors.support), groupErrorId: "support-error" })}
        {count("full", 30, { groupInvalid: Boolean(errors.support), groupErrorId: "support-error" })}
        {errors.support && (
          <p id="support-error" className={groupErrorClass}>
            {errors.support}
          </p>
        )}
      </fieldset>

      <fieldset className={sectionClass}>
        <legend className={sectionLegendClass}>体制</legend>
        {count("staff", 10)}
        <ChoiceGroup
          legend="準備時間"
          name="prep"
          options={prepOptions}
          value={form.prep}
          onChange={(prep) => setForm((f) => ({ ...f, prep }))}
        />
      </fieldset>

      <InputSummary
        genderRatio={genderRatio(form)}
        unsupported={unsupportedCount(form)}
        missing={missing}
        errorCount={Object.keys(errors).length}
      />

      <section aria-labelledby="candidates-heading" aria-live="polite">
        <h2 id="candidates-heading" className="mb-3 text-lg font-bold">
          おすすめのレク
        </h2>
        {!result && (
          <p className="rounded-xl bg-slate-100 px-4 py-4 text-slate-700">
            すべての項目を正しく入力すると候補が表示されます
          </p>
        )}
        {result?.status === "empty" && (
          <p className="rounded-xl border-2 border-amber-400 bg-amber-50 px-4 py-4 text-amber-950">
            {result.reason === "no-staff"
              ? "職員が0人のため実施できません。職員数を確認してください。"
              : "条件に合うレクがありません。職員数を増やすか、準備時間を長くすると候補が出る場合があります。"}
          </p>
        )}
        {result?.status === "ok" && (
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
