import { apiClient } from "@/lib/api/client";
import type { Me } from "@/lib/api/types";

export async function getMe() {
  const { data } = await apiClient.get<Me>("/me");
  return data;
}

/** PUT /me chỉ cho phép nhân viên sửa họ tên. */
export async function updateFullName(fullName: string) {
  await apiClient.put("/me", { fullName });
}
