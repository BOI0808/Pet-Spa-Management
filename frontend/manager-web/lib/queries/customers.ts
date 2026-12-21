import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  activateWalkInAccount,
  getCustomer,
  listCustomers,
  lockCustomerAccount,
  unlockCustomerAccount,
  unlockCustomerBooking,
} from "@/lib/api/endpoints/customers";
import type { ApiError } from "@/lib/api/errors";
import type { ActivateWalkInAccountRequest, CustomerListParams } from "@/lib/api/types";

/** 20 dòng mỗi trang (Quan-ly-khach-hang/03 MW-09 vùng 6). */
export const CUSTOMER_LIST_PAGE_SIZE = 20;

export const customerKeys = {
  all: ["customers"] as const,
  list: (params: CustomerListParams) => ["customers", "list", params] as const,
  detail: (customerId: string) => ["customers", "detail", customerId] as const,
};

/** GET /customers/{id} của Quản lý (MW-14). Nằm dưới khóa `["customers"]` nên gỡ khóa tự đặt lịch xong là tự tải lại. */
export function useCustomer(customerId: string) {
  return useQuery({ queryKey: customerKeys.detail(customerId), queryFn: () => getCustomer(customerId) });
}

/** GET /customers của Quản lý (MW-09). Đổi trang hoặc bộ lọc thì giữ dữ liệu cũ, làm mờ bảng cho đến khi có trang mới. */
export function useCustomers(params: Omit<CustomerListParams, "pageSize">) {
  const listParams = { ...params, pageSize: CUSTOMER_LIST_PAGE_SIZE };
  return useQuery({
    queryKey: customerKeys.list(listParams),
    queryFn: () => listCustomers(listParams),
    placeholderData: keepPreviousData,
  });
}

/**
 * Khóa / mở khóa tài khoản và gỡ khóa tự đặt lịch đều làm đổi cả danh sách, số trên chip và trang chi tiết, nên sau khi thành công
 * tải lại mọi dữ liệu dưới khóa `["customers"]`. Lỗi 409 (người khác đã đổi trạng thái trước) hoặc 404 cũng tải lại để màn hình
 * hiện đúng trạng thái mới (Frontend-Architecture 5.1).
 */
function useInvalidateCustomers() {
  const queryClient = useQueryClient();
  const invalidate = () => queryClient.invalidateQueries({ queryKey: customerKeys.all });
  return {
    onSuccess: invalidate,
    onError: (error: ApiError) => {
      if (error.status === 409 || error.status === 404) return invalidate();
    },
  };
}

/** POST /customers/{id}/lock-account (FR-ACC-07, BR-28). Trả số lịch sắp tới của khách để báo trong toast. */
export function useLockCustomerAccount() {
  return useMutation({
    mutationFn: ({ customerId, reason }: { customerId: string; reason: string }) => lockCustomerAccount(customerId, reason),
    ...useInvalidateCustomers(),
  });
}

/** POST /customers/{id}/unlock-account (FR-ACC-07). Không đổi trạng thái khóa tự đặt lịch. */
export function useUnlockCustomerAccount() {
  return useMutation({ mutationFn: unlockCustomerAccount, ...useInvalidateCustomers() });
}

/**
 * POST /customers/{id}/unlock-booking (FR-BOOK-07). Sau khi gỡ khóa tải lại mọi dữ liệu khách (danh sách, số trên chip);
 * lỗi 409 (khách đã được gỡ khóa) hoặc 404 cũng tải lại để dòng đó cập nhật (Frontend-Architecture 5.1).
 */
export function useUnlockCustomerBooking() {
  return useMutation({ mutationFn: unlockCustomerBooking, ...useInvalidateCustomers() });
}

/** POST /customers/{id}/account – kích hoạt tài khoản cho khách vãng lai. */
export function useActivateWalkInAccount() {
  return useMutation({
    mutationFn: ({ customerId, body }: { customerId: string; body: ActivateWalkInAccountRequest }) =>
      activateWalkInAccount(customerId, body),
    ...useInvalidateCustomers(),
  });
}
