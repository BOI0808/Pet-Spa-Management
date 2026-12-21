import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateFullName } from "@/lib/api/endpoints/me";
import type { Me } from "@/lib/api/types";
import { meKeys } from "@/lib/auth/use-session";

export function useUpdateFullName(userId: Me["userId"]) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateFullName,
    onSuccess: (_, fullName) => {
      const me = queryClient.getQueryData<Me>(meKeys.all);
      if (me?.userId !== userId) return;

      // Giữ tên đã lưu ngay cả khi lần GET /me tiếp theo thất bại.
      queryClient.setQueryData<Me>(meKeys.all, { ...me, fullName });
      void queryClient.invalidateQueries({ queryKey: meKeys.all });
    },
  });
}
