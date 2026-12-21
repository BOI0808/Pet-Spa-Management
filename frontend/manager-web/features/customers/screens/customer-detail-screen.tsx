"use client";

// MW-14 Chi tiết khách hàng – Quan-ly-khach-hang/03 mục 3 (UC-38, UC-22; FR-ACC-06, FR-BOOK-07). `/khach-hang/[customerId]`.
// Đầu trang có nút “Khóa tài khoản” / “Mở khóa tài khoản” (MW-09·D2, D3 – FR-ACC-07); thẻ Đặt lịch trực tuyến mở MW-09·D1.
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ErrorAlert } from "@/components/feedback/error-alert";
import { ForbiddenState } from "@/components/feedback/forbidden-state";
import { NotFoundState } from "@/components/feedback/not-found-state";
import { Icon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { isForbiddenError, toApiError } from "@/lib/api/errors";
import { useCustomer } from "@/lib/queries/customers";
import { CustomerBookingCard } from "../components/customer-detail/customer-booking-card";
import { CustomerContactCard } from "../components/customer-detail/customer-contact-card";
import { CustomerDetailHeader } from "../components/customer-detail/customer-detail-header";
import { CustomerPetsCard } from "../components/customer-detail/customer-pets-card";
import { CustomerRecentAppointmentsCard } from "../components/customer-detail/customer-recent-appointments-card";
import { CustomerStatTiles } from "../components/customer-detail/customer-stat-tiles";
import { ActivateAccountDialog } from "../components/activate-account-dialog";
import { LockAccountDialog } from "../components/lock-account-dialog";
import { UnlockAccountDialog } from "../components/unlock-account-dialog";
import { UnlockBookingDialog } from "../components/unlock-booking-dialog";
import { getCustomersBackHref } from "../filters";

/** Hai cột như `.split` của ui-demo: cột phải 360px, một cột từ 1180px trở xuống. */
const splitClass = "grid grid-cols-[minmax(0,1fr)_360px] items-start gap-6 max-[1180px]:grid-cols-1 max-[640px]:gap-4";

function CustomerDetailSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="mb-4 flex items-start gap-4">
        <Skeleton className="size-14 rounded-full" />
        <div className="flex flex-1 flex-col gap-2.5 pt-1">
          <Skeleton className="h-7 w-64 max-w-full" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
      </div>
      <div className="mb-4 grid grid-cols-4 gap-4 max-[1180px]:grid-cols-2">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-[106px] rounded-[14px]" />
        ))}
      </div>
      <div className={splitClass}>
        <div className="flex min-w-0 flex-col gap-4">
          <Skeleton className="h-40 rounded-[14px]" />
          <Skeleton className="h-72 rounded-[14px]" />
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <Skeleton className="h-56 rounded-[14px]" />
          <Skeleton className="h-36 rounded-[14px]" />
        </div>
      </div>
    </div>
  );
}

export function CustomerDetailScreen() {
  const { customerId } = useParams<{ customerId: string }>();
  const backHref = getCustomersBackHref(useSearchParams().get("from"));
  const query = useCustomer(customerId);
  const customer = query.data;
  const [unlockingBooking, setUnlockingBooking] = useState(false);
  const [lockingAccount, setLockingAccount] = useState(false);
  const [unlockingAccount, setUnlockingAccount] = useState(false);
  const [activatingAccount, setActivatingAccount] = useState(false);

  // Đường dẫn trên cùng như `.crumb` của ui-demo: “Khách hàng › <tên>”; quay về MW-09 giữ nguyên bộ lọc.
  const backLink = (
    <Link href={backHref} className="hover:text-lagoon">
      Khách hàng
    </Link>
  );

  return (
    <>
      <nav aria-label="Đường dẫn" className="mb-2 flex min-w-0 items-center gap-1.5 text-[13px] text-muted">
        {backLink}
        <Icon name="chev-r" className="size-3.5" />
        <span className="truncate">{customer?.fullName ?? "Chi tiết khách hàng"}</span>
      </nav>

      {customer ? (
        <>
          <CustomerDetailHeader
            customer={customer}
            onLockAccount={() => setLockingAccount(true)}
            onUnlockAccount={() => setUnlockingAccount(true)}
            onActivateAccount={() => setActivatingAccount(true)}
          />
          <CustomerStatTiles stats={customer.stats} />
          <div className={splitClass}>
            <div className="flex min-w-0 flex-col gap-4">
              <CustomerPetsCard pets={customer.pets} />
              <CustomerRecentAppointmentsCard appointments={customer.recentAppointments} />
            </div>
            <aside aria-label="Liên hệ và đặt lịch" className="flex min-w-0 flex-col gap-4">
              <CustomerContactCard customer={customer} />
              <CustomerBookingCard customer={customer} onUnlockBooking={() => setUnlockingBooking(true)} />
            </aside>
          </div>
          {unlockingBooking && <UnlockBookingDialog customer={customer} onClose={() => setUnlockingBooking(false)} />}
          {lockingAccount && (
            <LockAccountDialog
              customer={customer}
              upcomingCount={customer.stats.upcoming}
              onClose={() => setLockingAccount(false)}
            />
          )}
          {unlockingAccount && <UnlockAccountDialog customer={customer} onClose={() => setUnlockingAccount(false)} />}
          {activatingAccount && <ActivateAccountDialog customer={customer} onClose={() => setActivatingAccount(false)} />}
        </>
      ) : query.isError ? (
        isForbiddenError(query.error) ? (
          <ForbiddenState />
        ) : toApiError(query.error).status === 404 ? (
          <NotFoundState
            title="Không tìm thấy khách hàng"
            description="Khách hàng không tồn tại hoặc đường dẫn không đúng."
            action={
              <Link href={backHref} className="font-semibold text-lagoon-700 underline">
                Về danh sách khách hàng
              </Link>
            }
          />
        ) : (
          <div className="flex flex-col items-start gap-3">
            <ErrorAlert error={query.error} className="w-full" />
            <Button onClick={() => void query.refetch()}>Thử lại</Button>
          </div>
        )
      ) : (
        <CustomerDetailSkeleton />
      )}
    </>
  );
}
