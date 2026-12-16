import { Icon } from "@/components/icons";
import { Tag } from "@/components/ui/tag";
import type { Customer } from "@/lib/api/types";

const ACCOUNT_TAG = {
  Active: { tone: "ok", label: "Đang hoạt động" },
  Locked: { tone: "lock", label: "Tài khoản bị khóa" },
  NoAccount: { tone: "walkin", label: "Vãng lai" },
} as const;

/**
 * Tag trạng thái của một khách (Quan-ly-khach-hang/03 mục 2, bảng "Tag trạng thái"); dùng chung cho MW-09 và MW-14.
 * Tình trạng tài khoản (xanh / đỏ / cam "Vãng lai") và thêm tag cam "Khóa đặt lịch" khi khách bị khóa tự đặt lịch.
 */
export function CustomerStatusTags({ customer }: { customer: Pick<Customer, "accountStatus" | "isBookingLocked"> }) {
  const account = ACCOUNT_TAG[customer.accountStatus];
  return (
    <div className="flex flex-wrap gap-1.5">
      <Tag tone={account.tone}>{account.label}</Tag>
      {customer.isBookingLocked && (
        <Tag tone="warn">
          <Icon name="lock" className="size-3.5" />
          Khóa đặt lịch
        </Tag>
      )}
    </div>
  );
}
