import { redirect } from "next/navigation";
import { ROUTES } from "@/lib/routes";

// Đường dẫn cũ của MW-09 “Khách bị khóa tự đặt lịch”: nay là chip “Bị khóa tự đặt lịch” của màn Khách hàng.
export default function LockedCustomersRedirectPage() {
  redirect(`${ROUTES.customers}?bookingLocked=true`);
}
