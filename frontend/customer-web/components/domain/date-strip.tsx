import { formatDayMonth, formatWeekdayDayMonth, formatWeekdayShort } from "@/lib/format";

type DateStripProps = {
  /** Tên nhóm radio. */
  name: string;
  label: string;
  /** Các ngày “YYYY-MM-DD”. */
  dates: string[];
  value: string;
  onChange: (date: string) => void;
};

/** Dải ngày cuộn ngang (`.date-strip`, `.date-chip` của ui-demo), bọc radio thật để dùng được bàn phím. */
export function DateStrip({ name, label, dates, value, onChange }: DateStripProps) {
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-2 overflow-x-auto pb-1">
      {dates.map((date) => (
        <label
          key={date}
          className="relative w-[76px] flex-none cursor-pointer rounded-[10px] border border-line bg-white py-2.5 text-center text-ink transition-colors hover:border-line-strong has-checked:border-ink has-checked:bg-ink has-checked:text-white has-focus-visible:outline-3 has-focus-visible:-outline-offset-3 has-focus-visible:outline-lagoon/40"
        >
          <input
            type="radio"
            name={name}
            value={date}
            checked={date === value}
            onChange={() => onChange(date)}
            aria-label={formatWeekdayDayMonth(date)}
            className="peer sr-only"
          />
          <span className="block text-xs leading-4 text-muted peer-checked:text-[#B4BEBB]">
            {formatWeekdayShort(date)}
          </span>
          <span className="block text-lg font-semibold leading-6 tracking-[-0.01em] tabular-nums">{formatDayMonth(date)}</span>
        </label>
      ))}
    </div>
  );
}
