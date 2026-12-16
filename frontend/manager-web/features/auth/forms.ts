import type { RegisterOptions } from "react-hook-form";
import type { LoginRequest } from "@/lib/api/types";
import { normalizePhone, validatePhone } from "@/lib/validation";

export type LoginFormValues = {
  userName: string;
  password: string;
};

export const LOGIN_DEFAULT_VALUES: LoginFormValues = { userName: "", password: "" };

export const LOGIN_RULES = {
  userName: { validate: validatePhone },
  password: { required: "Vui lòng nhập mật khẩu." },
} satisfies {
  userName: RegisterOptions<LoginFormValues, "userName">;
  password: RegisterOptions<LoginFormValues, "password">;
};

export function toLoginRequest({ userName, password }: LoginFormValues): LoginRequest {
  return { userName: normalizePhone(userName), password };
}
