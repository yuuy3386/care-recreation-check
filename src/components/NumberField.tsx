type Props = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  max: number;
  /** この欄だけのエラー文言 */
  error?: string;
  /** まとまり全体のエラー（男女の合計など）があるとき true */
  groupInvalid?: boolean;
  /** まとまりのエラー文言の id（読み上げ用） */
  groupErrorId?: string;
};

/** 上下の三角ボタン（スピンボタン）を消す。Chrome・Safari・Edge と Firefox の両方に対応 */
const noSpinner =
  "[appearance:textfield] [&::-webkit-inner-spin-button]:m-0 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:m-0 [&::-webkit-outer-spin-button]:appearance-none";

/**
 * 人数の入力欄。値は文字列のまま扱い、空欄（未入力）と "0" を区別する。
 * スマホでは数字キーボードが開く。上下の三角ボタンは出さず、数字を直接入力・削除する。
 */
export function NumberField({ id, label, value, onChange, max, error, groupInvalid, groupErrorId }: Props) {
  const errorId = `${id}-error`;
  const invalid = Boolean(error) || Boolean(groupInvalid);
  const describedBy = [error ? errorId : undefined, groupInvalid ? groupErrorId : undefined]
    .filter(Boolean)
    .join(" ");

  return (
    <div>
      <div className="flex min-h-12 items-center justify-between gap-3">
        <label htmlFor={id} className="text-base">
          {label}
        </label>
        <div className="flex items-center gap-1.5">
          <input
            id={id}
            type="number"
            inputMode="numeric"
            min={0}
            max={max}
            step={1}
            placeholder="未入力"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy || undefined}
            className={`${noSpinner} h-12 w-24 rounded-xl border-2 px-3 text-right text-lg placeholder:text-sm placeholder:text-slate-400 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
              invalid ? "border-red-600 bg-red-50" : value === "" ? "border-dashed border-slate-400 bg-white" : "border-slate-400 bg-white"
            }`}
          />
          <span aria-hidden="true" className="text-base">
            人
          </span>
        </div>
      </div>
      {error && (
        <p id={errorId} className="mt-1 text-sm font-bold text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
