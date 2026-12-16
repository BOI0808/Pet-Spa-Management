"use client";

import { Alert } from "@/components/feedback/alert";
import { useToast } from "@/components/feedback/toast";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { toApiError } from "@/lib/api/errors";
import type { Customer, CustomerDetail } from "@/lib/api/types";
import { useUnlockCustomerAccount } from "@/lib/queries/customers";
import { formatDateTime } from "./customer-detail/detail-format";

/** 409 ACCOUNT_NOT_LOCKED, CUSTOMER_NO_ACCOUNT hoặc 404: trạng thái đã đổi ở nơi khác nên báo toast, tải lại rồi đóng. */
const STALE_CODES = new Set(["ACCOUNT_NOT_LOCKED", "CUSTOMER_NO_ACCOUNT"]);

type UnlockAccountDialogProps = {
  /** Từ MW-09 chỉ có dòng danh sách; từ MW-14 có thêm thời điểm và lý do khóa để hiện lại. */
  customer: Pick<Customer, "customerId" | "fullName" | "isBookingLocked"> &
    Partial<Pick<CustomerDetail, "accountLockedAt" | "accountLockReason">>;
  onClose: () => void;
};

/**
 * MW-09·D3 Mở khóa tài khoản <tên>? – Quan-ly-khach-hang/03 mục 4 (UC-39; FR-ACC-07), hộp thoại `m-unlock-account` của UI demo.
 * Hành động khôi phục nên dùng tông teal và nút chính. Mở khóa tài khoản không gỡ khóa tự đặt lịch (BR-28 độc lập BR-15),
 * nên nhắc Quản lý khi khách vẫn bị khóa tự đặt lịch.
 */
export function UnlockAccountDialog({ customer, onClose }: UnlockAccountDialogProps) {
  const { showSuccess, showError } = useToast();
  const unlock = useUnlockCustomerAccount();

  function handleConfirm() {
    unlock.mutate(customer.customerId, {
      onSuccess: () => {
        showSuccess(`Đã mở khóa tài khoản ${customer.fullName}.`);
        onClose();
      },
      onError: (error) => {
        const { status, code } = toApiError(error);
        if (status === 404 || (status === 409 && code && STALE_CODES.has(code))) {
          showError(error);
          onClose();
        }
      },
    });
  }

  return (
    <ConfirmDialog
      title={`Mở khóa tài khoản ${customer.fullName}?`}
      subtitle="Khách đã được cửa hàng cho phép sử dụng lại."
      icon="unlock"
      tone="teal"
      confirmLabel="Mở khóa"
      loading={unlock.isPending}
      error={unlock.error}
      onConfirm={handleConfirm}
      onClose={onClose}
    >
      <div className="flex flex-col gap-3">
        <p>Khách đăng nhập lại được ngay sau khi mở khóa.</p>
        {customer.accountLockReason && (
          // `.surface-soft` của ui-demo.
          <div className="rounded-[10px] bg-mist px-4 py-3.5">
            <div className="text-xs text-muted">
              Lý do khóa trước đó{customer.accountLockedAt ? ` (${formatDateTime(customer.accountLockedAt)})` : ""}
            </div>
            <div className="mt-1 break-words">{customer.accountLockReason}</div>
          </div>
        )}
        {customer.isBookingLocked && (
          <Alert tone="warn" icon="lock">
            Quyền tự đặt lịch trực tuyến vẫn đang bị khóa do vắng mặt nhiều lần. Gỡ riêng nếu cần.
          </Alert>
        )}
      </div>
    </ConfirmDialog>
  );
}
