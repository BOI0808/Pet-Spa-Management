"use client";

// MW-09 Khách hàng – Quan-ly-khach-hang/03 mục 2 (UC-37, UC-22; FR-ACC-05, FR-BOOK-07; BR-15). Thay màn “Khách bị khóa tự đặt lịch”.
// Tìm, lọc, sắp xếp, phân trang đều nằm trên URL. Mỗi dòng mở được MW-09·D1 (gỡ khóa tự đặt lịch), D2 (khóa tài khoản), D3 (mở khóa).
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Alert } from "@/components/feedback/alert";
import { ErrorAlert } from "@/components/feedback/error-alert";
import { ForbiddenState } from "@/components/feedback/forbidden-state";
import { Icon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Pager } from "@/components/ui/pager";
import { Skeleton } from "@/components/ui/skeleton";
import { isForbiddenError } from "@/lib/api/errors";
import type { Customer } from "@/lib/api/types";
import { useCustomers } from "@/lib/queries/customers";
import { CustomerFilterChips } from "../components/customer-filter-chips";
import { CustomerRow, cellClass, countColumnClass, lastVisitColumnClass } from "../components/customer-row";
import { CustomerToolbar } from "../components/customer-toolbar";
import { LockAccountDialog } from "../components/lock-account-dialog";
import { UnlockAccountDialog } from "../components/unlock-account-dialog";
import { UnlockBookingDialog } from "../components/unlock-booking-dialog";
import { buildCustomersHref, hasActiveFilter, parseCustomerFilters, toListParams, type CustomerFilters } from "../filters";

const headCellClass =
  "whitespace-nowrap border-b border-line bg-mist px-2.5 py-2.5 text-left text-xs font-semibold leading-4 text-muted";

function CustomersTableSkeleton() {
  return (
    <>
      {Array.from({ length: 5 }, (_, index) => (
        <tr key={index}>
          <td className={cellClass}>
            <div className="flex items-center gap-3">
              <Skeleton className="size-8 rounded-full" />
              <div className="flex flex-col gap-1.5">
                <Skeleton className="h-3.5 w-36" />
                <Skeleton className="h-3 w-28" />
              </div>
            </div>
          </td>
          <td className={cellClass}>
            <Skeleton className="h-3.5 w-24" />
          </td>
          <td className={cellClass}>
            <Skeleton className="h-6 w-28" />
          </td>
          <td className={`${cellClass} ${countColumnClass}`}>
            <Skeleton className="h-3.5 w-6" />
          </td>
          <td className={`${cellClass} ${countColumnClass}`}>
            <Skeleton className="h-3.5 w-6" />
          </td>
          <td className={`${cellClass} ${lastVisitColumnClass}`}>
            <Skeleton className="h-3.5 w-20" />
          </td>
          <td className={cellClass}>
            <Skeleton className="ml-auto h-8 w-14" />
          </td>
        </tr>
      ))}
    </>
  );
}

export function CustomersScreen() {
  const router = useRouter();
  const filters = parseCustomerFilters(useSearchParams());
  const filtered = hasActiveFilter(filters);
  const listHref = buildCustomersHref(filters);
  const [unlocking, setUnlocking] = useState<Customer | null>(null);
  const [lockingAccount, setLockingAccount] = useState<Customer | null>(null);
  const [unlockingAccount, setUnlockingAccount] = useState<Customer | null>(null);

  const query = useCustomers(toListParams(filters));
  const data = query.data;
  const counts = data?.counts;
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
  const firstRowNumber = data ? (data.page - 1) * data.pageSize + 1 : 0;

  /** Đổi tìm kiếm, chip hoặc sắp xếp thì về trang 1; `replace` để không thêm lịch sử cho mỗi lần lọc. */
  function navigate(next: Partial<CustomerFilters>, keepPage = false) {
    router.replace(buildCustomersHref({ ...filters, page: keepPage ? filters.page : 1, ...next }), { scroll: false });
  }

  function clearFilters() {
    router.replace(buildCustomersHref({ q: "", bookingLocked: false, sort: filters.sort, page: 1 }), { scroll: false });
  }

  function renderEmpty() {
    if (data === undefined) return null;
    if (data.total === 0 && !filtered) {
      return <EmptyState icon="users" title="Chưa có khách hàng nào." description="Khách tự đăng ký hoặc được lễ tân ghi nhận sẽ hiện ở đây." />;
    }
    if (data.total === 0) {
      return (
        <EmptyState
          icon="search"
          title="Không có khách nào khớp."
          description="Thử tìm bằng tên, số điện thoại hoặc email khác, hoặc bỏ bớt bộ lọc."
          action={
            <Button size="sm" onClick={clearFilters}>
              <Icon name="x" />
              Xóa bộ lọc
            </Button>
          }
        />
      );
    }
    if (data.items.length === 0) {
      return (
        <EmptyState
          icon="users"
          title="Trang này không còn khách nào."
          description="Danh sách đã thay đổi, hãy quay về trang đầu."
          action={<Button onClick={() => navigate({ page: 1 }, true)}>Về trang đầu</Button>}
        />
      );
    }
    return null;
  }

  const emptyContent = renderEmpty();

  // Vùng 1 – Tiêu đề; vùng 3 – Chip lọc; vùng 2 – Tìm và sắp xếp; vùng 4, 5 – Bảng; vùng 6 – Phân trang; vùng 7 – Ghi chú.
  return (
    <>
      <div className="mb-6">
        <h1>Khách hàng</h1>
        <p className="mt-1 min-h-5 text-muted">
          {counts && `${counts.all} khách hàng, trong đó ${counts.noAccount} khách vãng lai.`}
        </p>
      </div>

      {data === undefined && query.isError ? (
        isForbiddenError(query.error) ? (
          <ForbiddenState />
        ) : (
          <div className="flex flex-col items-start gap-3">
            <ErrorAlert error={query.error} className="w-full" />
            <Button onClick={() => void query.refetch()}>Thử lại</Button>
          </div>
        )
      ) : (
        <>
          <CustomerFilterChips
            status={filters.status}
            bookingLocked={filters.bookingLocked}
            counts={counts}
            onStatusChange={(status) => navigate({ status })}
            onBookingLockedChange={(bookingLocked) => navigate({ bookingLocked })}
          />

          <Card>
            <CustomerToolbar
              q={filters.q}
              sort={filters.sort}
              total={data?.total}
              onSearch={(q) => navigate({ q })}
              onSortChange={(sort) => navigate({ sort })}
            />

            {query.isError && data !== undefined && (
              <div className="border-b border-line-soft px-4 py-3">
                <ErrorAlert error={query.error} />
              </div>
            )}

            {emptyContent ?? (
              <div
                // `relative`: nhãn `sr-only` (position: absolute) trong nút của dòng phải nằm trong vùng cuộn này, nếu không nó tràn ra
                // ngoài và làm cả trang cuộn ngang ở 1024px.
                className={`relative overflow-x-auto ${query.isPlaceholderData ? "opacity-60" : ""}`}
                aria-busy={query.isPlaceholderData || undefined}
              >
                <table className="w-full border-separate border-spacing-0 text-sm">
                  <thead>
                    <tr>
                      <th className={headCellClass}>Khách hàng</th>
                      <th className={headCellClass}>Số điện thoại</th>
                      <th className={headCellClass}>Trạng thái</th>
                      <th className={`${headCellClass} ${countColumnClass}`}>Thú cưng</th>
                      <th className={`${headCellClass} ${countColumnClass}`}>Lịch hẹn</th>
                      <th className={`${headCellClass} ${lastVisitColumnClass}`}>Hẹn gần nhất</th>
                      <th className={`${headCellClass} text-right`}>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="[&>tr:last-child>td]:border-b-0">
                    {data ? (
                      data.items.map((customer) => (
                        <CustomerRow
                          key={customer.customerId}
                          customer={customer}
                          listHref={listHref}
                          onUnlockBooking={() => setUnlocking(customer)}
                          onLockAccount={() => setLockingAccount(customer)}
                          onUnlockAccount={() => setUnlockingAccount(customer)}
                        />
                      ))
                    ) : (
                      <CustomersTableSkeleton />
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {data && data.items.length > 0 && (
              <div className="flex flex-wrap items-center gap-3 border-t border-line-soft px-4 py-3 text-[13px] text-muted">
                <span>
                  Hiển thị {firstRowNumber} – {firstRowNumber + data.items.length - 1} trong {data.total} khách hàng
                </span>
                <Pager page={filters.page} totalPages={totalPages} onChange={(page) => navigate({ page }, true)} />
              </div>
            )}
          </Card>
        </>
      )}

      {/* "quá 3 lần trong 30 ngày" theo BR-15 và UI demo; ngưỡng thật lấy từ cấu hình NoShow.LockThreshold, đổi cấu hình thì phải sửa câu này. */}
      <Alert tone="neutral" className="mt-4">
        <span>
          <b>Khóa tài khoản</b>: khách không đăng nhập được nữa, lịch hẹn đã đặt vẫn giữ nguyên. <b>Khóa tự đặt lịch</b>: khách vẫn
          đăng nhập nhưng không tự đặt lịch mới; hệ thống tự khóa khi khách vắng mặt quá 3 lần trong 30 ngày. Khi bị khóa, khách vẫn
          đặt lịch được qua lễ tân tại quầy hoặc hotline.
        </span>
      </Alert>

      {unlocking && <UnlockBookingDialog customer={unlocking} onClose={() => setUnlocking(null)} />}
      {lockingAccount && <LockAccountDialog customer={lockingAccount} onClose={() => setLockingAccount(null)} />}
      {unlockingAccount && <UnlockAccountDialog customer={unlockingAccount} onClose={() => setUnlockingAccount(null)} />}
    </>
  );
}
