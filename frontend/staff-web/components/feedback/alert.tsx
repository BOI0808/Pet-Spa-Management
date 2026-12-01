import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons";

type AlertTone = "info" | "warn" | "success" | "danger" | "neutral";

// `.alert-*` của ui-demo: nền, viền và màu biểu tượng theo loại.
const TONE: Record<AlertTone, { box: string; icon: string; iconName: IconName }> = {
  info: { box: "border-[#CEDCEE] bg-info-50", icon: "text-info", iconName: "info" },
  warn: { box: "border-[#EEDCB6] bg-warning-50", icon: "text-warning", iconName: "alert" },
  success: { box: "border-[#C6E0CF] bg-success-50", icon: "text-success", iconName: "check-circle" },
  danger: { box: "border-[#EFCCC7] bg-danger-50", icon: "text-danger", iconName: "x-circle" },
  neutral: { box: "border-line bg-mist", icon: "text-muted", iconName: "info" },
};

type AlertProps = {
  tone?: AlertTone;
  title?: string;
  /** Biểu tượng riêng thay cho biểu tượng mặc định theo loại, ví dụ ổ khóa ở CW-06 vùng 9. */
  icon?: IconName;
  className?: string;
  children: ReactNode;
};

/** Cảnh báo, gợi ý nghiệp vụ nội tuyến (SA 6.1). Lỗi từ API dùng ErrorAlert. */
export function Alert({ tone = "info", title, icon, className = "", children }: AlertProps) {
  const style = TONE[tone];
  return (
    <div className={`flex items-start gap-3 rounded-[10px] border px-4 py-3.5 leading-5 ${style.box} ${className}`}>
      <Icon name={icon ?? style.iconName} className={`mt-px size-[18px] ${style.icon}`} />
      <div>
        {title && <div className="font-semibold">{title}</div>}
        {children}
      </div>
    </div>
  );
}
