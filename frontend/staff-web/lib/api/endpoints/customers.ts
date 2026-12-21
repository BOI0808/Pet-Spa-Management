import { apiClient } from "@/lib/api/client";
import type {
  ActivateWalkInAccountRequest,
  ActivateWalkInAccountResult,
  CustomerPage,
  WalkInCreated,
  WalkInRequest,
} from "@/lib/api/types";

export type CustomerSearchParams = { search: string; page?: number; pageSize?: number };

/** GET /customers – lễ tân tìm khách theo một phần số điện thoại (FR-ACC-04). */
export async function listCustomers(params: CustomerSearchParams) {
  const { data } = await apiClient.get<CustomerPage>("/customers", { params });
  return data;
}

/** POST /customers/walk-in – khách vãng lai không có tài khoản; trùng số → 409 DUPLICATE_CONTACT. */
export async function createWalkInCustomer(body: WalkInRequest) {
  const { data } = await apiClient.post<WalkInCreated>("/customers/walk-in", body);
  return data;
}

/** POST /customers/{id}/account – lễ tân kích hoạt tài khoản đăng nhập cho khách vãng lai. */
export async function activateWalkInAccount(customerId: string, body: ActivateWalkInAccountRequest) {
  const { data } = await apiClient.post<ActivateWalkInAccountResult>(`/customers/${customerId}/account`, body);
  return data;
}
