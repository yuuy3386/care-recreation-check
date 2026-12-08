import { type GenderRatio, formatGenderRatio } from "@/lib/summary";

/** 「男性：女性 ≈ 4：6」と「（5人・7人）」の途中で改行しないよう、2つに分けてそれぞれ折り返さない */
function RatioText({ ratio }: { ratio: GenderRatio }) {
  const text = formatGenderRatio(ratio);
  const i = text.indexOf("（");
  return (
    <>
      <span className="whitespace-nowrap">{text.slice(0, i)}</span>
      <span className="whitespace-nowrap">{text.slice(i)}</span>
    </>
  );
}

type Props = {
  genderRatio: GenderRatio | null;
  individualCare: { total: number; partial: number; full: number } | null;
  staff: number | null;
  missing: string[];
  errorCount: number;
};

/** 入力のまとめ：男女比・個別介助が必要な人数・担当職員（自動表示）と、未入力・エラーの状況 */
export function InputSummary({ genderRatio, individualCare, staff, missing, errorCount }: Props) {
  return (
    <section aria-labelledby="summary-heading" className="rounded-2xl bg-slate-100 p-4">
      <h2 id="summary-heading" className="mb-2 text-base font-bold">
        入力のまとめ
      </h2>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
        <dt className="text-slate-600">男女比</dt>
        <dd>{genderRatio ? <RatioText ratio={genderRatio} /> : "男女の人数を入力すると表示します"}</dd>
        <dt className="text-slate-600">個別介助が必要</dt>
        <dd>
          {individualCare
            ? `${individualCare.total}人（一部${individualCare.partial}人・全面${individualCare.full}人）`
            : "一部介助と全面介助の人数を入力すると表示します"}
        </dd>
        <dt className="text-slate-600">担当職員</dt>
        <dd>{staff !== null ? `${staff}人` : "職員数を1人以上入力すると表示します"}</dd>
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
