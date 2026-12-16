"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MouseEvent } from "react";
import { StatusBadge } from "@/components/domain/status-badge";
import { Icon } from "@/components/icons";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import type { CustomerRecentAppointment } from "@/lib/api/types";
import { formatAppointmentCode } from "@/lib/format";
import { APPOINTMENT_TYPE_LABELS } from "@/lib/labels";
import { ROUTES } from "@/lib/routes";
import { viewLinkClass } from "../customer-row";
import { formatRecentSchedule } from "./detail-format";

const headCellClass =
  "whitespace-nowrap border-b border-line bg-mist px-2.5 py-2.5 text-left text-xs font-semibold leading-4 text-muted";
const cellClass = "border-b border-line-soft px-2.5 py-3 align-middle";
// Cột “Xem” ẩn dưới 640px để bảng vừa màn 375px; mã lịch vẫn là liên kết mở MW-05.
const viewColumnClass = "max-[640px]:hidden";

function RecentAppointmentRow({ appointment }: { appointment: CustomerRecentAppointment }) {
  const router = useRouter();
  const href = ROUTES.appointmentDetail(appointment.appointmentId);
  const code = formatAppointmentCode(appointment.appointmentId);
  const schedule = formatRecentSchedule(appointment);
  const isHotel = appointment.type === "Hotel";

  // Bấm cả dòng mở MW-05; bàn phím dùng liên kết “Xem”.
  function handleRowClick(event: MouseEvent<HTMLTableRowElement>) {
    if ((event.target as HTMLElement).closest("a, button")) return;
    router.push(href);
  }

  return (
    <tr onClick={handleRowClick} className="cursor-pointer [&:hover>td]:bg-[#F8FAF9]">
      <td className={`${cellClass} whitespace-nowrap`}>
        <Link href={href} className="block font-bold text-ink hover:text-lagoon-700 hover:underline">
          {code}
        </Link>
        <span className={`mt-0.5 flex items-center gap-1 text-xs ${isHotel ? "text-hotel" : "text-lagoon"}`}>
          <Icon name={isHotel ? "bed" : "droplet"} className="size-3.5" />
          {APPOINTMENT_TYPE_LABELS[appointment.type]}
        </span>
      </td>
      <td className={`${cellClass} break-words`}>{appointment.petName}</td>
      <td className={`${cellClass} whitespace-nowrap tabular-nums`}>
        <span className="block">{schedule.primary}</span>
        {schedule.secondary && <small className="block text-xs text-muted">{schedule.secondary}</small>}
      </td>
      <td className={cellClass}>
        <StatusBadge status={appointment.status} />
        {appointment.cancelReason === "NoShow" && <div className="mt-1 text-xs text-muted">Vắng mặt</div>}
      </td>
      <td className={`${cellClass} ${viewColumnClass} text-right`}>
        <Link href={href} className={viewLinkClass} tabIndex={-1}>
          Xem<span className="sr-only"> lịch hẹn {code}</span>
        </Link>
      </td>
    </tr>
  );
}

/** MW-14 vùng 8: 10 lịch hẹn gần nhất của khách (API đã sắp xếp mới nhất trước); bấm dòng hoặc “Xem” mở MW-05. */
export function CustomerRecentAppointmentsCard({ appointments }: { appointments: CustomerRecentAppointment[] }) {
  return (
    <Card>
      <CardHeader title="Lịch hẹn gần đây">
        <span className="text-[13px] text-muted">10 lịch gần nhất</span>
      </CardHeader>
      {appointments.length === 0 ? (
        <CardBody>
          <p className="text-muted">Khách chưa có lịch hẹn nào.</p>
        </CardBody>
      ) : (
        // Bảng cuộn ngang riêng trong thẻ khi màn quá hẹp, trang không cuộn ngang (`.table-wrap` của ui-demo).
        // `relative` giữ các `sr-only` (định vị tuyệt đối) trong vùng cuộn, không làm cả trang cuộn ngang.
        <div className="relative overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr>
                <th className={headCellClass}>Mã, loại</th>
                <th className={headCellClass}>Thú cưng</th>
                <th className={headCellClass}>Thời gian</th>
                <th className={headCellClass}>Trạng thái</th>
                <th className={`${headCellClass} ${viewColumnClass}`}>
                  <span className="sr-only">Thao tác</span>
                </th>
              </tr>
            </thead>
            <tbody className="[&>tr:last-child>td]:border-b-0">
              {appointments.map((appointment) => (
                <RecentAppointmentRow key={appointment.appointmentId} appointment={appointment} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
