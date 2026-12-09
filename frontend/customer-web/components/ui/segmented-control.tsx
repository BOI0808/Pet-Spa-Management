import type { ReactNode } from "react";

export type SegmentedOption<Value extends string> = { value: Value; label: string; icon?: ReactNode };

type SegmentedControlProps<Value extends string> = {
  /** Tên nhóm cho trình đọc màn hình. */
  label: string;
  options: readonly SegmentedOption<Value>[];
  value: Value;
  onChange: (value: Value) => void;
  className?: string;
};

/** Nhóm nút chọn một (`.seg` của ui-demo); hẹp thì cuộn ngang trong chính nhóm nút. */
export function SegmentedControl<Value extends string>({
  label,
  options,
  value,
  onChange,
  className = "",
}: SegmentedControlProps<Value>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={`inline-flex max-w-full gap-0.5 overflow-x-auto rounded-[10px] bg-line-soft p-[3px] [scrollbar-width:none] ${className}`}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className={`inline-flex grow cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[9px] px-3.5 py-[7px] text-sm max-[640px]:gap-1 max-[640px]:px-2 ${
              selected ? "bg-white font-semibold text-ink shadow-[0_1px_2px_rgba(22,32,30,.08),0_0_0_1px_rgba(22,32,30,.04)]" : "font-medium text-ink"
            }`}
          >
            {option.icon}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
