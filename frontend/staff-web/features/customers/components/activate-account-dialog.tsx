"use client";

import { useState } from "react";
import { ErrorAlert } from "@/components/feedback/error-alert";
import { useToast } from "@/components/feedback/toast";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { toApiError } from "@/lib/api/errors";
import type { Customer } from "@/lib/api/types";
import { formatPhone } from "@/lib/format";
import { useActivateWalkInAccount } from "@/lib/queries/customers";

const STALE_CODES = new Set(["CUSTOMER_ALREADY_HAS_ACCOUNT"]);
const PASSWORD_HINT = "Tối thiểu 6 ký tự, gồm chữ hoa, chữ thường, chữ số và ký tự đặc biệt.";

function validatePassword(password: string) {
  return password.length < 6 ? "Mật khẩu tối thiểu 6 ký tự." : undefined;
}

function validateEmail(email: string) {
  const trimmed = email.trim();
  if (!trimmed) return undefined;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) ? undefined : "Email không đúng định dạng.";
}

type ActivateAccountDialogProps = {
  open: boolean;
  customer: Pick<Customer, "customerId" | "fullName" | "phone" | "email">;
  onClose: () => void;
};

/**
 * Hộp thoại để lễ tân kích hoạt tài khoản đăng nhập cho khách vãng lai.
 * Giữ nguyên hồ sơ khách hàng, thú cưng và toàn bộ lịch sử hẹn.
 */
export function ActivateAccountDialog({ open, customer, onClose }: ActivateAccountDialogProps) {
  const { showSuccess, showError } = useToast();
  const activate = useActivateWalkInAccount();
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState(customer.email ?? "");
  const [submitted, setSubmitted] = useState(false);

  const apiError = activate.error ? toApiError(activate.error) : null;
  const serverPasswordError = apiError?.status === 400 ? (apiError.detail ?? PASSWORD_HINT) : undefined;
  const passwordError = (submitted ? validatePassword(password) : undefined) ?? serverPasswordError;
  const emailError = submitted ? validateEmail(email) : undefined;
  const dialogError = apiError && apiError.status !== 400 ? activate.error : null;

  function handleConfirm() {
    setSubmitted(true);
    if (validatePassword(password) || validateEmail(email)) return;

    const trimmedEmail = email.trim();
    activate.mutate(
      {
        customerId: customer.customerId,
        body: {
          password,
          email: trimmedEmail || undefined,
        },
      },
      {
        onSuccess: () => {
          showSuccess(`Đã kích hoạt tài khoản cho ${customer.fullName} (tên đăng nhập: ${formatPhone(customer.phone)}).`);
          setPassword("");
          setSubmitted(false);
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
    <Modal
      open={open}
      onClose={onClose}
      title={`Kích hoạt tài khoản cho ${customer.fullName}?`}
      description={`Tên đăng nhập sẽ là số điện thoại ${formatPhone(customer.phone)}.`}
      icon="user-plus"
      tone="teal"
      busy={activate.isPending}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={activate.isPending}>
            Quay lại
          </Button>
          <Button variant="primary" loading={activate.isPending} onClick={handleConfirm}>
            Kích hoạt tài khoản
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-3">
        <p className="text-muted">
          Toàn bộ hồ sơ thú cưng và lịch sử hẹn của khách vãng lai này sẽ được giữ nguyên và liên kết với tài khoản mới.
        </p>
        <Field
          id={`activate-account-password-${customer.customerId}`}
          label="Mật khẩu tạm"
          required
          hint={PASSWORD_HINT}
          error={passwordError}
        >
          {(control) => (
            <Input
              {...control}
              type="password"
              autoComplete="new-password"
              value={password}
              disabled={activate.isPending}
              onChange={(event) => {
                setPassword(event.target.value);
                if (activate.error) activate.reset();
              }}
            />
          )}
        </Field>
        <Field
          id={`activate-account-email-${customer.customerId}`}
          label="Email (tùy chọn)"
          error={emailError}
        >
          {(control) => (
            <Input
              {...control}
              type="email"
              autoComplete="email"
              value={email}
              disabled={activate.isPending}
              onChange={(event) => {
                setEmail(event.target.value);
                if (activate.error) activate.reset();
              }}
            />
          )}
        </Field>
        {Boolean(dialogError) && <ErrorAlert error={dialogError} />}
      </div>
    </Modal>
  );
}

