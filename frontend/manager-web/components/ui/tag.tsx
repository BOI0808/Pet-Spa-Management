import type { ReactNode } from "react";

type TagTone = "default" | "ok" | "busy" | "lock" | "warn" | "walkin" | "account";

// `.tag`, `.tag-ok` và `.st-pill.busy` (chuồng đang chứa) của ui-demo. Chỉ khai báo tông đang dùng; thêm tông khác khi có màn cần.
const TONE_CLASS: Record<TagTone, string> = {
  default: "bg-line-soft text-ink",
  ok: "bg-success-50 text-success",
  busy: "bg-st-active-bg text-st-active",
  // `.tag-lock`, `.tag-warn`, `.tag-walkin` (MW-09): tài khoản bị khóa màu đỏ; khóa tự đặt lịch và khách vãng lai màu cam.
  lock: "bg-danger-50 text-danger",
  warn: "bg-apricot-50 text-apricot-700",
  walkin: "bg-apricot-50 text-apricot-700",
  // `.tag-account` (MW-14): khách có tài khoản.
  account: "bg-lagoon-50 text-lagoon-700",
};

/** Nhãn mô tả ngắn (“Đang cung cấp”, “Đã ngừng”); không dùng cho trạng thái lịch hẹn (đã có Badge). */
export function Tag({ tone = "default", children }: { tone?: TagTone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-[7px] px-[9px] text-xs font-medium ${TONE_CLASS[tone]}`}
    >
      {children}
    </span>
  );
}
