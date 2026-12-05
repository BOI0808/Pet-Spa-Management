import { Icon } from "@/components/icons";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMoney } from "@/lib/format";
import type { UnpaidSummary } from "@/lib/queries/payments";

type UnpaidKpiTileProps = {
  /** `undefined` khi chưa tải xong hoặc tải lỗi. */
  summary: UnpaidSummary | undefined;
  isError: boolean;
};

function getSubline(summary: UnpaidSummary) {
  if (summary.count === 0) return "Không có khoản nào cần thu.";
  if (summary.isPartial) return `${formatMoney(summary.amount)} trong ${summary.loadedCount} khoản đầu tiên`;
  return formatMoney(summary.amount);
}

/** Thẻ số liệu “Chưa thanh toán” của MW-10 vùng 1 (`.kpi.accent` của ui-demo): số khoản và tổng tiền. G-07: tạm chỉ có thẻ này. */
export function UnpaidKpiTile({ summary, isError }: UnpaidKpiTileProps) {
  return (
    <div className="flex flex-col gap-1.5 rounded-[14px] border border-[#EBCF97] bg-white px-5 py-[18px] shadow-[inset_0_3px_0_var(--color-apricot)]">
      <div className="flex items-center gap-2 text-[13px] text-muted">
        <Icon name="hourglass" className="size-[18px] text-warning" />
        Chưa thanh toán
      </div>
      <div className="text-[32px] font-semibold leading-[38px] tracking-[-0.025em] tabular-nums">
        {summary ? summary.count : isError ? "–" : <Skeleton className="h-[38px] w-12" />}
      </div>
      <div className="text-xs leading-4 text-muted">
        {summary ? getSubline(summary) : isError ? "Chưa tải được số liệu." : <Skeleton className="h-4 w-32" />}
      </div>
    </div>
  );
}
