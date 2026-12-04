"use client";

import { useId, type ReactNode } from "react";
import { ErrorAlert } from "@/components/feedback/error-alert";
import { Icon, type IconName } from "@/components/icons";
import { Button } from "./button";
import { Overlay } from "./overlay";

type DialogTone = "warn" | "danger" | "teal";

// `.mh-icon.warn`, `.mh-icon.danger`, `.mh-icon.teal` của ui-demo: `danger` cho hành động khó hoàn tác như vô hiệu hóa tài khoản;
// `teal` cho hành động khôi phục không nguy hiểm như gỡ khóa tự đặt lịch, nút xác nhận là nút chính thay vì nút đỏ.
const ICON_TONE_CLASS: Record<DialogTone, string> = {
  warn: "bg-apricot-50 text-warning",
  danger: "bg-danger-50 text-danger",
  teal: "bg-lagoon-50 text-lagoon",
};

type ConfirmDialogProps = {
  title: string;
  /** Dòng phụ dưới tiêu đề. */
  subtitle?: string;
  icon: IconName;
  /** Tông ô biểu tượng; mặc định `warn`. */
  tone?: DialogTone;
  confirmLabel: string;
  /** Chữ của nút đóng hộp thoại; mặc định “Quay lại”. */
  cancelLabel?: string;
  /** Đang gửi lệnh: nút xác nhận hiện spinner, không đóng được. */
  loading?: boolean;
  /** Lỗi của lần xác nhận gần nhất, hiện ngay trong hộp thoại (UI-Screens 2.2). */
  error?: unknown;
  onConfirm: () => void;
  onClose: () => void;
  /** Hậu quả của hành động. */
  children: ReactNode;
};

/** Hộp thoại xác nhận (SA 6.6): nút xác nhận nêu đúng hậu quả, nút còn lại mặc định là “Quay lại”. Tông `teal` dùng nút chính, các tông còn lại dùng nút đỏ. */
export function ConfirmDialog({
  title,
  subtitle,
  icon,
  tone = "warn",
  confirmLabel,
  cancelLabel = "Quay lại",
  loading = false,
  error,
  onConfirm,
  onClose,
  children,
}: ConfirmDialogProps) {
  const titleId = useId();

  return (
    <Overlay labelledBy={titleId} onClose={onClose} locked={loading}>
      <div className="max-h-[calc(100vh-40px)] w-full max-w-[480px] animate-pop-in overflow-auto rounded-[20px] bg-white shadow-pop">
        <div className="flex items-start gap-3.5 px-5 pt-5">
          <span className={`grid size-10 shrink-0 place-items-center rounded-[10px] ${ICON_TONE_CLASS[tone]}`}>
            <Icon name={icon} className="size-[22px]" />
          </span>
          <div>
            <h2 id={titleId} className="text-lg leading-[26px]">
              {title}
            </h2>
            {subtitle && <p className="mt-0.5 text-muted">{subtitle}</p>}
          </div>
        </div>
        <div className="flex flex-col gap-3 px-5 py-4">
          <div>{children}</div>
          <ErrorAlert error={error} />
        </div>
        <div className="flex justify-end gap-2.5 px-5 pb-5 pt-3.5">
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button variant={tone === "teal" ? "primary" : "danger-solid"} onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Overlay>
  );
}
