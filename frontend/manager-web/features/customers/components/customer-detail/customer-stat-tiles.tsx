import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons";
import type { CustomerStats } from "@/lib/api/types";
import { formatMoney } from "@/lib/format";

type StatTileProps = {
  icon: IconName;
  label: string;
  value: ReactNode;
  note: ReactNode;
  /** Nền Apricot (`.kpi.accent`) khi số liệu cần Quản lý chú ý. */
  accent?: boolean;
};

/** Một thẻ số liệu (`.kpi` của ui-demo), chỉ để đọc nên không bấm được như thẻ ở MW-02. */
function StatTile({ icon, label, value, note, accent = false }: StatTileProps) {
  return (
    <div
      className={`flex min-w-0 flex-col gap-1.5 rounded-[14px] border px-5 py-[18px] ${
        accent ? "border-[#EBCF97] bg-white shadow-[inset_0_3px_0_var(--color-apricot)]" : "border-line bg-white"
      }`}
    >
      <span className="flex items-center gap-2 text-[13px] text-muted">
        <Icon name={icon} className={`size-[18px] ${accent ? "text-warning" : "text-muted"}`} />
        {label}
      </span>
      <span className="whitespace-nowrap text-[32px] font-semibold leading-[38px] tracking-[-0.025em] tabular-nums max-[640px]:text-[22px] max-[640px]:leading-7">
        {value}
      </span>
      <span className="text-xs leading-4 text-muted">{note}</span>
    </div>
  );
}

/**
 * MW-14 vùng 4: bốn thẻ số liệu lịch hẹn và thanh toán; “Đã hủy” nổi bật khi khách từng vắng mặt.
 * Hai cột từ 1180px trở xuống (cùng mốc với `.split`): ở 1024px vùng nội dung chỉ khoảng 550px, bốn cột làm số tiền tràn ô.
 */
export function CustomerStatTiles({ stats }: { stats: CustomerStats }) {
  return (
    <div className="mb-4 grid grid-cols-4 gap-4 max-[1180px]:grid-cols-2 max-[640px]:gap-3">
      <StatTile icon="calendar" label="Lịch hẹn" value={stats.totalAppointments} note={`${stats.upcoming} lịch sắp tới`} />
      <StatTile icon="check-circle" label="Hoàn tất" value={stats.completed} note="lịch spa và lưu trú" />
      <StatTile
        icon="x-circle"
        label="Đã hủy"
        value={stats.cancelled}
        note={`${stats.noShowTotal} lần vắng mặt`}
        accent={stats.noShowTotal > 0}
      />
      <StatTile icon="wallet" label="Đã thanh toán" value={formatMoney(stats.totalPaid)} note="tổng các khoản Đã thanh toán" />
    </div>
  );
}
