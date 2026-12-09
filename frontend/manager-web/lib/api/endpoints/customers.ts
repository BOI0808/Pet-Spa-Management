import { apiClient } from "@/lib/api/client";
import type { CustomerListParams, CustomerPage } from "@/lib/api/types";

/**
 * GET /customers của Quản lý – FR-ACC-05 (Quan-ly-khach-hang/02 mục 3.1). Toàn bộ khách, lọc theo tìm kiếm, tình trạng tài khoản,
 * khóa tự đặt lịch; kèm `counts` cho số trên chip. Tham số trống thì không gửi.
 */
export async function listCustomers({ search, accountStatus, bookingLocked, sort, page, pageSize }: CustomerListParams) {
  const { data } = await apiClient.get<CustomerPage>("/customers", {
    params: { search: search || undefined, accountStatus, bookingLocked, sort, page, pageSize },
  });
  return data;
}

/** POST /customers/{id}/unlock-booking – FR-BOOK-07, BR-15. 204; khách không còn bị khóa → 409 CUSTOMER_NOT_LOCKED, không có khách → 404 NOT_FOUND. */
export async function unlockCustomerBooking(customerId: string) {
  await apiClient.post(`/customers/${customerId}/unlock-booking`);
}
