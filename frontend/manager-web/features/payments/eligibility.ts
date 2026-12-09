import type { AppointmentDetail, Payment } from "@/lib/api/types";

export function getStayPaymentHold(payment: Payment, appointment: AppointmentDetail) {
  if (payment.kind !== "Stay" || payment.status !== "Unpaid") return null;
  if (appointment.status === "Cancelled") return "Lịch đã hủy";
  if (appointment.pendingCostConfirmation) return "Chờ khách xác nhận chi phí";
  if (appointment.status === "Confirmed" && appointment.actualWeightKg == null) {
    return "Cần đối chiếu cân nặng trước khi thu";
  }
  return null;
}
