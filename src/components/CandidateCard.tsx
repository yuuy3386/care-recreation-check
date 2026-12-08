import type { Candidate, Level } from "@/lib/recommend";

const levelStyle: Record<Level, string> = {
  高: "bg-emerald-700 text-white",
  中: "bg-amber-300 text-amber-950",
  低: "bg-slate-200 text-slate-800",
};

type Props = {
  rank: number;
  candidate: Candidate;
};

export function CandidateCard({ rank, candidate }: Props) {
  const { recreation, level, reasons, tips } = candidate;
  return (
    <article
      aria-labelledby={`candidate-${recreation.id}`}
      className="rounded-2xl border-2 border-slate-200 bg-white p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 id={`candidate-${recreation.id}`} className="text-xl font-bold">
          <span className="mr-2 text-base text-slate-600">{rank}位</span>
          {recreation.name}
        </h3>
        <span className={`shrink-0 rounded-full px-3 py-1 text-sm font-bold ${levelStyle[level]}`}>
          おすすめ度：{level}
        </span>
      </div>
      <p className="mt-1 text-sm text-slate-600">準備時間：{recreation.prepMinutes}分</p>

      <h4 className="mt-3 text-sm font-bold text-slate-700">理由</h4>
      <ul className="mt-1 list-disc space-y-1 pl-5">
        {reasons.map((reason) => (
          <li key={reason}>{reason}</li>
        ))}
      </ul>

      {tips.length > 0 && (
        <>
          <h4 className="mt-3 text-sm font-bold text-slate-700">実施時の工夫</h4>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            {tips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </>
      )}
    </article>
  );
}
