import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateFullName } from "@/lib/api/endpoints/me";
import { meKeys } from "@/lib/auth/use-session";

export function useUpdateFullName() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateFullName,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: meKeys.all }),
  });
}
