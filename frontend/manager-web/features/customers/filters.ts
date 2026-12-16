import type { CustomerAccountStatus, CustomerCounts, CustomerListParams, CustomerSort } from "@/lib/api/types";
import { ROUTES } from "@/lib/routes";

/** Chip tình trạng tài khoản trên URL (`?status=`); không có tham số là "Tất cả". */
export type CustomerStatusFilter = "active" | "locked" | "walk-in";

/** Thứ tự trên URL (`?sort=`); không có tham số là "Mới tạo trước". */
export type CustomerSortFilter = "newest" | "name" | "last-visit";

/**
 * Bộ lọc MW-09 lưu trên URL: `?q=&status=&bookingLocked=true&sort=&page=` (Quan-ly-khach-hang/03 mục 2).
 * Tải lại trang hoặc gửi đường dẫn cho người khác vẫn giữ nguyên bộ lọc.
 */
export type CustomerFilters = {
  /** Chuỗi tìm đã cắt khoảng trắng hai đầu; rỗng là không tìm. */
  q: string;
  status?: CustomerStatusFilter;
  bookingLocked: boolean;
  sort: CustomerSortFilter;
  /** Đếm từ 1. */
  page: number;
};

const STATUS_TO_API: Record<CustomerStatusFilter, CustomerAccountStatus> = {
  active: "Active",
  locked: "Locked",
  "walk-in": "NoAccount",
};

const SORT_TO_API: Record<CustomerSortFilter, CustomerSort> = {
  newest: "CreatedAtDesc",
  name: "NameAsc",
  "last-visit": "LastAppointmentDesc",
};

/** Bốn chip chọn một (vùng 3), theo thứ tự của UI demo. `countKey` là trường tương ứng trong `counts`. */
export const STATUS_CHIPS: readonly { status?: CustomerStatusFilter; label: string; countKey: keyof CustomerCounts }[] = [
  { label: "Tất cả", countKey: "all" },
  { status: "active", label: "Đang hoạt động", countKey: "active" },
  { status: "locked", label: "Tài khoản bị khóa", countKey: "locked" },
  { status: "walk-in", label: "Khách vãng lai", countKey: "noAccount" },
];

/** Ba lựa chọn sắp xếp (vùng 2). */
export const SORT_OPTIONS: readonly { value: CustomerSortFilter; label: string }[] = [
  { value: "newest", label: "Mới tạo trước" },
  { value: "name", label: "Tên A → Z" },
  { value: "last-visit", label: "Hẹn gần đây nhất" },
];

function isStatus(value: string | null): value is CustomerStatusFilter {
  return value !== null && Object.hasOwn(STATUS_TO_API, value);
}

function isSort(value: string | null): value is CustomerSortFilter {
  return value !== null && Object.hasOwn(SORT_TO_API, value);
}

/** Giá trị thiếu hoặc lạ thì dùng mặc định (tất cả, mới tạo trước, trang 1) thay vì báo lỗi. */
export function parseCustomerFilters(searchParams: { get: (name: string) => string | null }): CustomerFilters {
  const status = searchParams.get("status");
  const sort = searchParams.get("sort");
  const page = Number(searchParams.get("page"));

  return {
    q: (searchParams.get("q") ?? "").trim(),
    status: isStatus(status) ? status : undefined,
    bookingLocked: searchParams.get("bookingLocked") === "true",
    sort: isSort(sort) ? sort : "newest",
    page: Number.isInteger(page) && page >= 1 ? page : 1,
  };
}

/** Có tìm kiếm hoặc chip lọc nào đang bật (sắp xếp không tính là lọc). */
export function hasActiveFilter(filters: CustomerFilters) {
  return Boolean(filters.q || filters.status || filters.bookingLocked);
}

/** Đường dẫn MW-09 kèm bộ lọc; giá trị mặc định thì bỏ để URL gọn. */
export function buildCustomersHref(filters: CustomerFilters) {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.status) params.set("status", filters.status);
  if (filters.bookingLocked) params.set("bookingLocked", "true");
  if (filters.sort !== "newest") params.set("sort", filters.sort);
  if (filters.page > 1) params.set("page", String(filters.page));
  const query = params.toString();
  return query ? `${ROUTES.customers}?${query}` : ROUTES.customers;
}

/**
 * Đường dẫn MW-14 của một khách. Đang lọc ở MW-09 thì gửi kèm `?from=` để liên kết “Khách hàng” ở MW-14 quay về đúng bộ lọc
 * (Quan-ly-khach-hang/03 mục 3 vùng 1).
 */
export function buildCustomerDetailHref(customerId: string, listHref: string = ROUTES.customers) {
  const detailHref = ROUTES.customerDetail(customerId);
  return listHref === ROUTES.customers ? detailHref : `${detailHref}?from=${encodeURIComponent(listHref)}`;
}

/** `?from=` của MW-14 → đường dẫn MW-09 để quay lại. Chỉ nhận đường dẫn MW-09 trong web này; giá trị khác về danh sách gốc. */
export function getCustomersBackHref(from: string | null) {
  if (from && (from === ROUTES.customers || from.startsWith(`${ROUTES.customers}?`))) return from;
  return ROUTES.customers;
}

/** Bộ lọc trên URL → tham số GET /customers. */
export function toListParams(filters: CustomerFilters): Omit<CustomerListParams, "pageSize"> {
  return {
    search: filters.q || undefined,
    accountStatus: filters.status ? STATUS_TO_API[filters.status] : undefined,
    bookingLocked: filters.bookingLocked || undefined,
    sort: SORT_TO_API[filters.sort],
    page: filters.page,
  };
}
