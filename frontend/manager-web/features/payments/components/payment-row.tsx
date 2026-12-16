import Link from "next/link";
import { PaymentStatusBadge } from "@/components/domain/status-badge";
import { Button } from "@/components/ui/button";
import type { Payment } from "@/lib/api/types";
import { formatAppointmentCode, formatDayMonth, formatMoney } from "@/lib/format";
import { PAYMENT_KIND_LABELS, PAYMENT_METHOD_LABELS } from "@/lib/labels";
import { useAppointmentDetail } from "@/lib/queries/appointments";
import { ROUTES } from "@/lib/routes";
import { toStoreDate, toStoreTime } from "@/lib/time";
import { getStayPaymentHold } from "../eligibility";

export const cellClass = "border-b border-line-soft px-3.5 py-3 align-middle";

/** “2026-10-05T09:12:00+00:00” → “16:12 05/10” theo múi giờ cửa hàng. */
function formatPaidAt(iso: string) {
  return `${toStoreTime(iso)} ${formatDayMonth(toStoreDate(iso))}`;
}

type PaymentRowProps = {
  payment: Payment;
  /** Mở hộp thoại ghi nhận tại quầy (MW-10·D1) cho khoản này. */
  onRecord: (payment: Payment) => void;
};

/**
 * Một dòng của bảng MW-10 (vùng 3). `Payment` chưa có tên thú cưng, tên khách, người xác nhận (G-07)
 * nên cột Lịch hẹn chỉ có mã, liên kết sang MW-05; cột Ghi nhận chỉ có phương thức và thời điểm.
 * Khoản lưu trú chưa thu dùng dữ liệu chi tiết để kiểm bước đối chiếu cân nặng (BR-23).
 */
export function PaymentRow({ payment, onRecord }: PaymentRowProps) {
  const isPaid = payment.status === "Paid";
  const needsWeightCheck = !isPaid && payment.kind === "Stay";
  // shortcut: Tối đa 20 lượt tải chi tiết mỗi trang để kiểm BR-23, bỏ khi danh sách khoản thu trả đủ điều kiện thu lưu trú (G-07).
  const appointment = useAppointmentDetail(payment.appointmentId, { enabled: needsWeightCheck });
  let hold: string | null = null;
  if (needsWeightCheck) {
    if (appointment.isError) hold = "Chưa kiểm tra được điều kiện thu";
    else if (appointment.data) hold = getStayPaymentHold(payment, appointment.data);
    else hold = "Đang kiểm tra điều kiện thu…";
  }

  return (
    // Rê chuột đổi nền cả dòng: `.table tbody tr:hover td` của ui-demo.
    <tr className="[&:hover>td]:bg-[#F8FAF9]">
      <td className={`${cellClass} whitespace-nowrap`}>
        <Link href={ROUTES.appointmentDetail(payment.appointmentId)} className="font-semibold text-lagoon-700 underline">
          {formatAppointmentCode(payment.appointmentId)}
        </Link>
      </td>
      <td className={`${cellClass} whitespace-nowrap`}>{PAYMENT_KIND_LABELS[payment.kind]}</td>
      <td className={`${cellClass} whitespace-nowrap font-semibold tabular-nums`}>{formatMoney(payment.amount)}</td>
      <td className={cellClass}>
        <PaymentStatusBadge status={payment.status} />
      </td>
      <td className={`${cellClass} whitespace-nowrap`}>
        {isPaid ? (
          <div className="leading-[18px]">
            <span className="font-semibold">{payment.method ? PAYMENT_METHOD_LABELS[payment.method] : "–"}</span>
            {payment.paidAt && <small className="block text-xs text-muted tabular-nums">{formatPaidAt(payment.paidAt)}</small>}
          </div>
        ) : (
          <span className="text-muted">–</span>
        )}
      </td>
      <td className={`${cellClass} whitespace-nowrap text-right`}>
        {hold ? (
          <span className="block min-w-32 whitespace-normal text-xs text-muted">{hold}</span>
        ) : !isPaid && (
          <Button variant="secondary" size="sm" onClick={() => onRecord(payment)}>
            Ghi nhận
          </Button>
        )}
      </td>
    </tr>
  );
}
