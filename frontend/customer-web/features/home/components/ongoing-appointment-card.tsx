"use client";

// CW-03 vùng 2 – thẻ “Đang diễn ra” bên phải lời chào (UI-Screens.md, `.hero-next` của ui-demo).
import Link from "next/link";
import { useState } from "react";
import { useQueries, useQueryClient } from "@tanstack/react-query";
import { StatusBadge } from "@/components/domain/status-badge";
import { PetAvatar } from "@/components/domain/pet-avatar";
import { Countdown } from "@/components/feedback/countdown";
import { Icon } from "@/components/icons";
import {
  formatSlotRange,
  isOnSite,
  ONGOING_SOURCE_SIZE,
  ONGOING_STATUSES,
  pickHighlightAppointment,
} from "@/features/appointments/appointments";
import { getAppointment } from "@/lib/api/endpoints/appointments";
import type { Appointment, CostConfirmation } from "@/lib/api/types";
import { formatDayMonth, formatWeekdayShort } from "@/lib/format";
import { appointmentKeys, useAppointmentsByStatuses } from "@/lib/queries/appointments";
import { usePets } from "@/lib/queries/pets";
import { ROUTES } from "@/lib/routes";
import { addDays, getStoreToday, toStoreDate } from "@/lib/time";

// Cùng tham số với CW-08 để dùng chung dữ liệu đã tải.
const PET_LIST_PARAMS = { page: 1, pageSize: 50 };
const ONGOING_PARAMS = { pageSize: ONGOING_SOURCE_SIZE };

/** “hôm nay”, “ngày mai”, “T4 02/12”. */
function dayText(date: string, today: string) {
  if (date === today) return "hôm nay";
  if (date === addDays(today, 1)) return "ngày mai";
  return `${formatWeekdayShort(date)} ${formatDayMonth(date)}`;
}

/** “Lịch spa 09:00 – 11:00 hôm nay”; “Lưu trú 05/12 – 07/12”. */
function describeSchedule(appointment: Appointment, today: string) {
  if (appointment.type === "Hotel") {
    const { plannedCheckIn, plannedCheckOut } = appointment;
    if (!plannedCheckIn || !plannedCheckOut) return "Lưu trú";
    return `Lưu trú ${formatDayMonth(toStoreDate(plannedCheckIn))} – ${formatDayMonth(toStoreDate(plannedCheckOut))}`;
  }
  if (!appointment.slotStart) return "Lịch spa";
  return `Lịch spa ${formatSlotRange(appointment)} ${dayText(toStoreDate(appointment.slotStart), today)}`;
}

/**
 * Lịch gần nhất đang ở cửa hàng hoặc sắp tới; có yêu cầu xác nhận chi phí mới đang chờ thì nhắc kèm đồng hồ đếm ngược
 * và lối vào CW-09 (UF-10). Không có lịch nào, đang tải hoặc lỗi tải thì ẩn thẻ: đây chỉ là lời nhắc, lịch hẹn vẫn
 * xem được ở CW-08.
 */
export function OngoingAppointmentCard() {
  const queryClient = useQueryClient();
  // Hôm nay theo múi giờ cửa hàng, cố định trong lần mở màn (như CW-08).
  const [today] = useState(getStoreToday);
  const ongoing = useAppointmentsByStatuses(ONGOING_STATUSES, ONGOING_PARAMS);
  const pets = usePets(PET_LIST_PARAMS);
  // Yêu cầu chi phí mới chỉ phát sinh lúc tiếp nhận (UF-10): tải chi tiết các lịch `Received` (thường chỉ 1 – 2 lịch)
  // để biết lịch nào đang chờ khách xác nhận. Cùng khóa với CW-08, CW-09 nên dùng chung dữ liệu đã tải.
  const received = ongoing.items.filter((item) => item.status === "Received");
  const details = useQueries({
    queries: received.map((item) => ({
      queryKey: appointmentKeys.detail(item.appointmentId),
      queryFn: () => getAppointment(item.appointmentId),
    })),
  });
  const pendingById = new Map<string, CostConfirmation>();
  for (const detail of details) {
    const pending = detail.data?.pendingCostConfirmation;
    if (detail.data && pending?.status === "Pending") pendingById.set(detail.data.appointmentId, pending);
  }

  const appointment =
    ongoing.isPending || ongoing.error ? null : pickHighlightAppointment(ongoing.items, new Set(pendingById.keys()));
  if (!appointment) return null;

  const pet = pets.data?.items.find((item) => item.petId === appointment.petId) ?? null;
  const petName = appointment.petName ?? pet?.name ?? "Thú cưng";
  const onSite = isOnSite(appointment);
  const pending = pendingById.get(appointment.appointmentId);
  const href = ROUTES.appointmentDetail(appointment.appointmentId);

  return (
    <div className="relative z-10 rounded-2xl bg-white p-4 text-ink">
      <div className="mb-3 flex items-center justify-between gap-3">
        {/* “Sắp tới” khi chưa có lịch ở cửa hàng: (Đề xuất), UI-Screens chỉ mô tả trường hợp đang ở cửa hàng. */}
        <h2 className="text-base font-semibold">{onSite ? "Đang diễn ra" : "Sắp tới"}</h2>
        <StatusBadge status={appointment.status} />
      </div>
      <div className="flex min-w-0 items-center gap-3">
        <PetAvatar species={pet?.species ?? null} />
        <div className="min-w-0 flex-1">
          <div className="break-words font-semibold">
            {onSite ? `${petName} đang ở cửa hàng` : `Lịch hẹn của ${petName}`}
          </div>
          <div className="break-words text-xs leading-4 text-muted">{describeSchedule(appointment, today)}</div>
        </div>
      </div>
      {pending ? (
        <>
          <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-[#F1D9A2] bg-[#FFF6E3] px-3 py-2.5">
            <Icon name="alert" className="mt-px size-[18px] text-[#B87400]" />
            <div className="text-sm leading-[18px]">
              Cần bạn xác nhận chi phí mới{" "}
              <span className="ml-1 inline-block">
                <Countdown
                  expiresAt={pending.expiresAt}
                  onExpire={() => void queryClient.invalidateQueries({ queryKey: appointmentKeys.all })}
                />
              </span>
            </div>
          </div>
          <Link
            href={href}
            className="mt-3 inline-flex items-center gap-1.5 font-semibold text-lagoon hover:text-lagoon-700"
          >
            Xem và xác nhận
            <Icon name="chev-r" className="size-4" />
          </Link>
        </>
      ) : (
        <Link
          href={href}
          className="mt-3 inline-flex items-center gap-1.5 font-semibold text-lagoon hover:text-lagoon-700"
        >
          Xem chi tiết
          <Icon name="chev-r" className="size-4" />
        </Link>
      )}
    </div>
  );
}

