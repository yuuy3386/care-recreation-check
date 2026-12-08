type Props = {
  genderRatio: { male: number; female: number } | null;
  unsupported: number | null;
  missing: string[];
  errorCount: number;
};

/** 入力のまとめ：男女比・支援なしの人数（自動表示）と、未入力・エラーの状況 */
export function InputSummary({ genderRatio, unsupported, missing, errorCount }: Props) {
  return (
    <section aria-labelledby="summary-heading" className="rounded-2xl bg-slate-100 p-4">
      <h2 id="summary-heading" className="mb-2 text-base font-bold">
        入力のまとめ
      </h2>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
        <dt className="text-slate-600">男女比</dt>
        <dd>
          {genderRatio ? `男性${genderRatio.male}%・女性${genderRatio.female}%` : "男女の人数を入力すると表示します"}
        </dd>
        <dt className="text-slate-600">支援なし</dt>
        <dd>{unsupported !== null ? `${unsupported}人` : "参加人数と支援別の人数を入力すると表示します"}</dd>
      </dl>
      <p className="mt-2 text-xs text-slate-600">男女比と年齢層は表示のみで、候補の判定には使いません。</p>
      {missing.length > 0 && (
        <p className="mt-2 font-bold text-slate-800">未入力の項目：{missing.join("、")}</p>
      )}
      {errorCount > 0 && (
        <p className="mt-2 font-bold text-red-700">入力内容を確認してください（{errorCount}件）</p>
      )}
    </section>
  );
}
