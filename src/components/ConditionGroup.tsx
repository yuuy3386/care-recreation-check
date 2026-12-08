import type { Option } from "@/data/conditions";

type Props<T extends string | number> = {
  legend: string;
  name: string;
  options: Option<T>[];
  value: T | undefined;
  onChange: (value: T) => void;
};

/** 1問分の選択肢。sr-only の本物の radio を label で包み、ボタン全体をタップ対象にする */
export function ConditionGroup<T extends string | number>({
  legend,
  name,
  options,
  value,
  onChange,
}: Props<T>) {
  return (
    <fieldset>
      <legend className="mb-2 text-base font-bold">{legend}</legend>
      <div className="grid grid-cols-2 gap-2">
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <label
              key={String(option.value)}
              className={`flex min-h-12 cursor-pointer items-center gap-1.5 rounded-xl border-2 px-2.5 py-2 text-base transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-blue-600 ${
                selected
                  ? "border-blue-700 bg-blue-700 font-bold text-white"
                  : "border-slate-300 bg-white text-slate-900"
              }`}
            >
              <input
                type="radio"
                className="sr-only"
                name={name}
                value={String(option.value)}
                checked={selected}
                onChange={() => onChange(option.value)}
              />
              <span
                aria-hidden="true"
                className={`flex size-5 shrink-0 items-center justify-center rounded-full border-2 text-xs ${
                  selected ? "border-white bg-white text-blue-700" : "border-slate-400 text-transparent"
                }`}
              >
                ✓
              </span>
              <span>{option.label}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
