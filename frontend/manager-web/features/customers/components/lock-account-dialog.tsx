"use client";

import { useState } from "react";
import { useToast } from "@/components/feedback/toast";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Field, Textarea } from "@/components/ui/field";
import { toApiError } from "@/lib/api/errors";
import type { Customer } from "@/lib/api/types";
import { useLockCustomerAccount } from "@/lib/queries/customers";

/** Lý do khóa: 5–500 ký tự sau khi bỏ khoảng trắng hai đầu (FR-ACC-07; Quan-ly-khach-hang/02 mục 3.3). */
const REASON_MIN = 5;
const REASON_MAX = 500;
const REASON_ERROR = "Nhập lý do từ 5 đến 500 ký tự.";

/** 409 ACCOUNT_ALREADY_LOCKED, CUSTOMER_NO_ACCOUNT hoặc 404: trạng thái đã đổi ở nơi khác nên báo toast, tải lại rồi đóng. */
const STALE_CODES = new Set(["ACCOUNT_ALREADY_LOCKED", "CUSTOMER_NO_ACCOUNT"]);

function validateReason(reason: string) {
  const length = reason.trim().length;
  return length < REASON_MIN || length > REASON_MAX ? REASON_ERROR : undefined;
}

type LockAccountDialogProps = {
  customer: Pick<Customer, "customerId" | "fullName">;
  /** Số lịch sắp tới nếu đã biết (MW-14 có `stats.upcoming`); MW-09 không có số này nên câu hậu quả nói chung. */
  upcomingCount?: number;
  onClose: () => void;
};

/**
 * MW-09·D2 Khóa tài khoản <tên>? – Quan-ly-khach-hang/03 mục 4 (UC-39; FR-ACC-07, BR-28), hộp thoại `m-lock-account` của UI demo.
 * Hành động nguy hiểm: tông đỏ, bắt buộc nhập lý do. Kiểm tra lý do ở web trước khi gửi; 400 từ backend cũng hiện dưới ô lý do.
 * Thành công: toast kèm số lịch sắp tới (lịch không bị hủy), danh sách và chi tiết tự tải lại.
 */
export function LockAccountDialog({ customer, upcomingCount, onClose }: LockAccountDialogProps) {
  const { showSuccess, showError } = useToast();
  const lock = useLockCustomerAccount();
  const [reason, setReason] = useState("");
  // Chỉ báo lỗi sau lần bấm “Khóa tài khoản” đầu tiên; sau đó kiểm tra lại theo từng lần gõ.
  const [submitted, setSubmitted] = useState(false);

  const apiError = lock.error ? toApiError(lock.error) : null;
  const serverReasonError = apiError?.status === 400 ? (apiError.detail ?? REASON_ERROR) : undefined;
  const reasonError = (submitted ? validateReason(reason) : undefined) ?? serverReasonError;
  // Lỗi 400 đã hiện dưới ô lý do, không lặp lại ở khung lỗi chung của hộp thoại.
  const dialogError = apiError && apiError.status !== 400 ? lock.error : null;

  function handleConfirm() {
    setSubmitted(true);
    if (validateReason(reason)) return;

    lock.mutate(
      { customerId: customer.customerId, reason: reason.trim() },
      {
        onSuccess: ({ upcomingAppointmentCount }) => {
          showSuccess(
            upcomingAppointmentCount > 0
              ? `Đã khóa tài khoản ${customer.fullName}. Khách còn ${upcomingAppointmentCount} lịch hẹn sắp tới.`
              : `Đã khóa tài khoản ${customer.fullName}.`,
          );
          onClose();
        },
        onError: (error) => {
          const { status, code } = toApiError(error);
          if (status === 404 || (status === 409 && code && STALE_CODES.has(code))) {
            showError(error);
            onClose();
          }
        },
      },
    );
  }

  return (
    <ConfirmDialog
      title={`Khóa tài khoản ${customer.fullName}?`}
      subtitle="Dùng khi khách vi phạm quy định của cửa hàng."
      icon="lock"
      tone="danger"
      confirmLabel="Khóa tài khoản"
      loading={lock.isPending}
      error={dialogError}
      onConfirm={handleConfirm}
      onClose={onClose}
    >
      <div className="flex flex-col gap-3">
        <ul className="list-disc space-y-1 pl-[18px]">
          <li>Khách mất quyền đăng nhập ngay, kể cả khi đang đăng nhập.</li>
          <li>
            {upcomingCount
              ? `${upcomingCount} lịch hẹn sắp tới của khách được giữ nguyên.`
              : "Lịch hẹn đã đặt của khách được giữ nguyên."}{" "}
            Xử lý từng lịch ở Lịch hẹn nếu cần.
          </li>
          <li>Khách vẫn có thể đặt lịch qua lễ tân tại quầy hoặc hotline.</li>
        </ul>
        <Field
          id="lock-account-reason"
          label="Lý do khóa"
          required
          hint={`Từ 5 đến 500 ký tự. Lý do hiện ở trang chi tiết khách hàng. ${reason.length}/${REASON_MAX}`}
          error={reasonError}
        >
          {(control) => (
            <Textarea
              {...control}
              rows={3}
              value={reason}
              disabled={lock.isPending}
              onChange={(event) => {
                setReason(event.target.value);
                if (lock.error) lock.reset();
              }}
            />
          )}
        </Field>
      </div>
    </ConfirmDialog>
  );
}
