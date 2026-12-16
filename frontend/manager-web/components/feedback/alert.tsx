import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons";

type AlertTone = "danger" | "info" | "neutral" | "warn";

// `.alert-*` của ui-demo: nền, viền và màu biểu tượng theo tông (cùng bộ màu với Alert của customer-web).
const TONE: Record<AlertTone, { box: string; icon: string; iconName: IconName }> = {
  danger: { box: "border-[#EFCCC7] bg-danger-50", icon: "text-danger", iconName: "x-circle" },
  info: { box: "border-[#CEDCEE] bg-info-50", icon: "text-info", iconName: "info" },
  // `.alert-neutral`: ghi chú trung tính nền Mist (MW-09 vùng 7).
  neutral: { box: "border-line bg-mist", icon: "text-muted", iconName: "info" },
  // `.alert-warn`: lưu ý cần để ý nhưng không phải lỗi (MW-09·D3: quyền tự đặt lịch vẫn bị khóa).
  warn: { box: "border-[#EEDCB6] bg-warning-50", icon: "text-warning", iconName: "alert" },
};

type AlertProps = {
  /** Mặc định `danger` để các nơi đang dùng `<Alert>` không đổi giao diện. */
  tone?: AlertTone;
  /** Thay biểu tượng mặc định của tông, ví dụ `ban` cho “Tài khoản bị khóa” ở MW-14. */
  icon?: IconName;
  className?: string;
  children: ReactNode;
};

/**
 * Cảnh báo nghiệp vụ nội tuyến do web tự phát hiện (khác `ErrorAlert`: không nhận lỗi từ API).
 * Có tông danger, info, neutral và warn; thêm tông success khi có màn cần (Design-System 4.2).
 */
export function Alert({ tone = "danger", icon, className = "", children }: AlertProps) {
  const style = TONE[tone];
  return (
    // Chỉ lỗi mới cần trình đọc màn hình đọc ngay; ghi chú tĩnh (info) thì không.
    <div
      role={tone === "danger" ? "alert" : undefined}
      className={`flex items-start gap-3 rounded-[10px] border px-4 py-3.5 leading-5 ${style.box} ${className}`}
    >
      <Icon name={icon ?? style.iconName}className={`mt-px size-[18px] ${style.icon}`} />
      <div>{children}</div>
    </div>
  );
}
