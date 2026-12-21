import { Alert } from "@/components/feedback/alert";
import { Icon } from "@/components/icons";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Tag } from "@/components/ui/tag";
import type { CustomerDetail } from "@/lib/api/types";
import { formatDate, formatPhone, getInitials } from "@/lib/format";
import { toStoreDate } from "@/lib/time";
import { CustomerStatusTags } from "../customer-status-tags";
import { formatDateTime } from "./detail-format";

type CustomerDetailHeaderProps = {
  customer: CustomerDetail;
  /** Mở MW-09·D2 “Khóa tài khoản?”. Không truyền thì không hiện nút. */
  onLockAccount?: () => void;
  /** Mở MW-09·D3 “Mở khóa tài khoản?”. Không truyền thì không hiện nút. */
  onUnlockAccount?: () => void;
  /** Mở hộp thoại kích hoạt tài khoản cho khách vãng lai. Không truyền thì không hiện nút. */
  onActivateAccount?: () => void;
};

/**
 * MW-14 vùng 2, 3: avatar lớn, họ tên, tag tình trạng, số điện thoại, email, “Khách từ”; nút khóa / mở khóa tài khoản bên phải
 * (khách vãng lai có nút kích hoạt tài khoản). Tài khoản bị khóa: avatar xám và cảnh báo đỏ ghi thời điểm, lý do khóa.
 */
export function CustomerDetailHeader({
  customer,
  onLockAccount,
  onUnlockAccount,
  onActivateAccount,
}: CustomerDetailHeaderProps) {
  const isLocked = customer.accountStatus === "Locked";
  const isWalkIn = customer.accountStatus === "NoAccount";
  const action =
    customer.accountStatus === "Active" && onLockAccount ? (
      <Button variant="danger" onClick={onLockAccount}>
        <Icon name="lock" />
        Khóa tài khoản
      </Button>
    ) : isLocked && onUnlockAccount ? (
      <Button onClick={onUnlockAccount}>
        <Icon name="unlock" />
        Mở khóa tài khoản
      </Button>
    ) : isWalkIn && onActivateAccount ? (
      <Button variant="primary" onClick={onActivateAccount}>
        <Icon name="user-plus" />
        Kích hoạt tài khoản
      </Button>
    ) : null;

  return (
    <>
      <div className="mb-4 flex items-start gap-4 max-[640px]:flex-wrap">
        <Avatar initials={getInitials(customer.fullName)} tone={isLocked ? "muted" : "apricot"} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="break-words">{customer.fullName}</h1>
            {customer.hasAccount && <Tag tone="account">Có tài khoản</Tag>}
            <CustomerStatusTags customer={customer} />
          </div>
          <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-muted">
            <span className="flex items-center gap-1.5 tabular-nums">
              <Icon name="phone" className="size-4" />
              <span className="sr-only">Số điện thoại: </span>
              {formatPhone(customer.phone)}
            </span>
            {customer.email && (
              <span className="flex min-w-0 items-center gap-1.5 break-all">
                <Icon name="mail" className="size-4" />
                <span className="sr-only">Email: </span>
                {customer.email}
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <Icon name="calendar" className="size-4" />
              Khách từ {formatDate(toStoreDate(customer.createdAt))}
            </span>
          </div>
        </div>
        {action}
      </div>

      {isLocked && customer.accountLockedAt && (
        <Alert icon="ban" className="mb-4">
          <div className="font-semibold">Tài khoản bị khóa lúc {formatDateTime(customer.accountLockedAt)}</div>
          {customer.accountLockReason && <div className="break-words">Lý do: {customer.accountLockReason}</div>}
        </Alert>
      )}
    </>
  );
}
