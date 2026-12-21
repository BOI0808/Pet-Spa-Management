import { apiClient } from "@/lib/api/client";
import type {
  ActivateWalkInAccountRequest,
  ActivateWalkInAccountResult,
  CustomerDetail,
  CustomerListParams,
  CustomerPage,
  LockCustomerAccountResult,
} from "@/lib/api/types";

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

/**
 * GET /customers/{id} – FR-ACC-06 (Quan-ly-khach-hang/02 mục 3.2), chỉ Quản lý. Thông tin liên hệ, tài khoản, khóa tự đặt lịch,
 * số liệu, thú cưng và 10 lịch gần nhất. Không có khách → 404 NOT_FOUND.
 */
export async function getCustomer(customerId: string) {
  const { data } = await apiClient.get<CustomerDetail>(`/customers/${customerId}`);
  return data;
}

/** POST /customers/{id}/unlock-booking – FR-BOOK-07, BR-15. 204; khách không còn bị khóa → 409 CUSTOMER_NOT_LOCKED, không có khách → 404 NOT_FOUND. */
export async function unlockCustomerBooking(customerId: string) {
  await apiClient.post(`/customers/${customerId}/unlock-booking`);
}

/**
 * POST /customers/{id}/lock-account – FR-ACC-07, BR-28 (Quan-ly-khach-hang/02 mục 3.3), chỉ Quản lý. Lý do 5–500 ký tự sau khi bỏ khoảng trắng
 * hai đầu, sai → 400 VALIDATION_ERROR; không có khách → 404; khách vãng lai → 409 CUSTOMER_NO_ACCOUNT; đã khóa → 409 ACCOUNT_ALREADY_LOCKED.
 * Trả số lịch sắp tới của khách để báo cho Quản lý (lịch không bị hủy).
 */
export async function lockCustomerAccount(customerId: string, reason: string) {
  const { data } = await apiClient.post<LockCustomerAccountResult>(`/customers/${customerId}/lock-account`, { reason });
  return data;
}

/**
 * POST /customers/{id}/unlock-account – FR-ACC-07 (Quan-ly-khach-hang/02 mục 3.4), không có body. 204; không có khách → 404;
 * khách vãng lai → 409 CUSTOMER_NO_ACCOUNT; tài khoản đang hoạt động → 409 ACCOUNT_NOT_LOCKED.
 */
export async function unlockCustomerAccount(customerId: string) {
  await apiClient.post(`/customers/${customerId}/unlock-account`);
}

/**
 * POST /customers/{id}/account – Lễ tân hoặc Quản lý kích hoạt tài khoản cho khách vãng lai.
 * Giữ nguyên CustomerId, thú cưng và lịch sử hẹn. 201; không có khách → 404; đã có tài khoản → 409 CUSTOMER_ALREADY_HAS_ACCOUNT.
 */
export async function activateWalkInAccount(customerId: string, body: ActivateWalkInAccountRequest) {
  const { data } = await apiClient.post<ActivateWalkInAccountResult>(`/customers/${customerId}/account`, body);
  return data;
}
