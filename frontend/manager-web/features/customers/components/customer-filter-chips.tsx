import type { ReactNode } from "react";
import { Icon } from "@/components/icons";
import type { CustomerCounts } from "@/lib/api/types";
import { STATUS_CHIPS, type CustomerStatusFilter } from "../filters";

// `.chip`, `.chip.is-active`, `.chip .cnt` của ui-demo (giống chip MW-08): nút tròn, đang chọn thì nền Ink, số đếm đổi màu theo.
function Chip({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`inline-flex h-[34px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-[13px] font-medium focus-visible:outline-[3px] focus-visible:outline-lagoon/40 ${
        pressed ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-[#A9C6CB]"
      }`}
    >
      {children}
    </button>
  );
}

function Count({ pressed, value }: { pressed: boolean; value: number | undefined }) {
  if (value === undefined) return null;
  return <span className={`text-xs font-semibold ${pressed ? "text-[#A9C4C9]" : "text-muted"}`}>{value}</span>;
}

type CustomerFilterChipsProps = {
  status?: CustomerStatusFilter;
  bookingLocked: boolean;
  /** Chưa có (đang tải lần đầu) thì ẩn số. */
  counts?: CustomerCounts | null;
  onStatusChange: (status: CustomerStatusFilter | undefined) => void;
  onBookingLockedChange: (bookingLocked: boolean) => void;
};

/**
 * Vùng 3 của MW-09: bốn chip tình trạng tài khoản chọn một và chip “Bị khóa tự đặt lịch” bật/tắt riêng, kết hợp được với chip kia.
 * Số trên chip là `counts` của API (đếm trên toàn bộ khách, không theo tìm kiếm).
 */
export function CustomerFilterChips({ status, bookingLocked, counts, onStatusChange, onBookingLockedChange }: CustomerFilterChipsProps) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      <div role="group" aria-label="Lọc theo tình trạng tài khoản" className="flex flex-wrap gap-2">
        {STATUS_CHIPS.map((chip) => {
          const pressed = chip.status === status;
          return (
            <Chip key={chip.countKey} pressed={pressed} onClick={() => onStatusChange(chip.status)}>
              {chip.label}
              <Count pressed={pressed} value={counts?.[chip.countKey]} />
            </Chip>
          );
        })}
      </div>
      <Chip pressed={bookingLocked} onClick={() => onBookingLockedChange(!bookingLocked)}>
        <Icon name="lock" className="size-4" />
        Bị khóa tự đặt lịch
        <Count pressed={bookingLocked} value={counts?.bookingLocked} />
      </Chip>
    </div>
  );
}
