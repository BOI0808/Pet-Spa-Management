"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MouseEvent } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import type { Customer } from "@/lib/api/types";
import { formatDate, formatPhone, getInitials } from "@/lib/format";
import { toStoreDate } from "@/lib/time";
import { buildCustomerDetailHref } from "../filters";
import { CustomerStatusTags } from "./customer-status-tags";

// Lề ngang 10px như MW-03 để bảng vừa bề rộng nội dung ở 1024px.
export const cellClass = "border-b border-line-soft px-2.5 py-3 align-middle";

/**
 * Cột số liệu ẩn dần khi màn hẹp để bảng vừa khung, không phải cuộn mới thấy nút (Quan-ly-khach-hang/03 mục 7): “Thú cưng”, “Lịch hẹn”
 * ẩn dưới 1180px (bề rộng nội dung ở 1024px chỉ khoảng 700px); “Hẹn gần nhất” ẩn thêm dưới 640px. Số liệu đầy đủ xem ở MW-14.
 */
export const countColumnClass = "max-[1180px]:hidden";
export const lastVisitColumnClass = "max-[640px]:hidden";

// Liên kết “Xem” dáng `.btn-ghost.btn-sm` của ui-demo; dùng thẻ `a` vì chỉ chuyển trang.
export const viewLinkClass =
  "inline-flex min-h-[34px] items-center justify-center whitespace-nowrap rounded-[10px] px-3 text-[13px] font-semibold text-ink hover:bg-line-soft focus-visible:outline-[3px] focus-visible:outline-lagoon/40";

type CustomerRowProps = {
  customer: Customer;
  /** Đường dẫn MW-09 kèm bộ lọc hiện tại, để MW-14 quay lại đúng chỗ. */
  listHref: string;
  onUnlockBooking: () => void;
  /** Mở MW-09·D2 “Khóa tài khoản?” – chỉ khách có tài khoản đang hoạt động. */
  onLockAccount: () => void;
  /** Mở MW-09·D3 “Mở khóa tài khoản?” – chỉ tài khoản đang bị khóa. */
  onUnlockAccount: () => void;
};

/**
 * Một dòng của bảng MW-09 (vùng 4, 5). Bấm cả dòng hoặc “Xem” để mở MW-14; tài khoản bị khóa hiển thị mờ, avatar xám như nhân viên
 * đã vô hiệu hóa ở MW-08. Nút theo tình trạng (UI demo MW-09): đang hoạt động có “Khóa”, bị khóa có “Mở khóa”, bị khóa tự đặt lịch
 * có thêm “Gỡ khóa đặt lịch”; khách vãng lai chỉ có “Xem”.
 */
export function CustomerRow({ customer, listHref, onUnlockBooking, onLockAccount, onUnlockAccount }: CustomerRowProps) {
  const router = useRouter();
  const detailHref = buildCustomerDetailHref(customer.customerId, listHref);
  const isLocked = customer.accountStatus === "Locked";

  // Bấm vào nút hoặc liên kết trong dòng thì để phần tử đó tự xử lý; bàn phím dùng liên kết “Xem”.
  function handleRowClick(event: MouseEvent<HTMLTableRowElement>) {
    if ((event.target as HTMLElement).closest("a, button")) return;
    router.push(detailHref);
  }

  return (
    // Rê chuột đổi nền cả dòng: `.table tbody tr:hover td` của ui-demo.
    <tr onClick={handleRowClick} className={`cursor-pointer [&:hover>td]:bg-[#F8FAF9] ${isLocked ? "opacity-70" : ""}`}>
      <td className={cellClass}>
        <div className="flex items-center gap-3">
          <Avatar initials={getInitials(customer.fullName)} tone={isLocked ? "muted" : "apricot"} />
          <div className="min-w-[110px] leading-[18px]">
            <span className="block break-words font-semibold">{customer.fullName}</span>
            <small className="block break-all text-xs text-muted">{customer.email || "–"}</small>
          </div>
        </div>
      </td>
      <td className={`${cellClass} whitespace-nowrap tabular-nums`}>{formatPhone(customer.phone)}</td>
      <td className={cellClass}>
        <CustomerStatusTags customer={customer} />
      </td>
      <td className={`${cellClass} ${countColumnClass} tabular-nums`}>{customer.petCount}</td>
      <td className={`${cellClass} ${countColumnClass} tabular-nums`}>{customer.appointmentCount}</td>
      <td className={`${cellClass} ${lastVisitColumnClass} whitespace-nowrap tabular-nums`}>
        {customer.lastAppointmentAt ? formatDate(toStoreDate(customer.lastAppointmentAt)) : <span className="text-muted">Chưa có</span>}
      </td>
      <td className={`${cellClass} text-right`}>
        <div className="flex flex-wrap justify-end gap-1 max-[1180px]:flex-col max-[1180px]:items-end">
          <Link href={detailHref} className={viewLinkClass}>
            Xem<span className="sr-only"> khách hàng {customer.fullName}</span>
          </Link>
          {customer.isBookingLocked && (
            <Button size="sm" onClick={onUnlockBooking}>
              Gỡ khóa đặt lịch<span className="sr-only"> của {customer.fullName}</span>
            </Button>
          )}
          {customer.accountStatus === "Active" && (
            <Button size="sm" variant="danger" onClick={onLockAccount}>
              Khóa<span className="sr-only"> tài khoản {customer.fullName}</span>
            </Button>
          )}
          {isLocked && (
            <Button size="sm" onClick={onUnlockAccount}>
              Mở khóa<span className="sr-only"> tài khoản {customer.fullName}</span>
            </Button>
          )}
        </div>
      </td>
    </tr>
  );
}
