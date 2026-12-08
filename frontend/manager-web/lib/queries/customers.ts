import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { listCustomers, unlockCustomerBooking } from "@/lib/api/endpoints/customers";
import type { ApiError } from "@/lib/api/errors";
import type { CustomerListParams } from "@/lib/api/types";

/** 20 dòng mỗi trang (Quan-ly-khach-hang/03 MW-09 vùng 6). */
export const CUSTOMER_LIST_PAGE_SIZE = 20;

export const customerKeys = {
  all: ["customers"] as const,
  list: (params: CustomerListParams) => ["customers", "list", params] as const,
};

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
 * POST /customers/{id}/unlock-booking (FR-BOOK-07). Sau khi gỡ khóa tải lại mọi dữ liệu khách (danh sách, số trên chip);
 * lỗi 409 (khách đã được gỡ khóa) hoặc 404 cũng tải lại để dòng đó cập nhật (Frontend-Architecture 5.1).
 */
export function useUnlockCustomerBooking() {
  const queryClient = useQueryClient();
  const invalidate = () => queryClient.invalidateQueries({ queryKey: customerKeys.all });
  return useMutation({
    mutationFn: unlockCustomerBooking,
    onSuccess: invalidate,
    onError: (error: ApiError) => {
      if (error.status === 409 || error.status === 404) return invalidate();
    },
  });
}
