"use client";

// CW-03 vùng 2 – thẻ “Đang diễn ra” bên phải lời chào (UI-Screens.md, `.hero-next` của ui-demo).
import Link from "next/link";
import { useState } from "react";
import { useQueries, useQueryClient } from "@tanstack/react-query";
import { StatusBadge } from "@/components/domain/status-badge";
import { PetAvatar } from "@/components/domain/pet-avatar";
import { Alert } from "@/components/feedback/alert";
import { Countdown } from "@/components/feedback/countdown";
import { Icon } from "@/components/icons";
import {
  formatSlotRange,
  isOnSite,
  ONGOING_SOURCE_SIZE,
  ONGOING_STATUSES,
  pickHighlightAppointment,
} from "@/features/appointments/appointments";
import type { Appointment, CostConfirmation } from "@/lib/api/types";
import { formatDayMonth, formatWeekdayShort } from "@/lib/format";
import { appointmentDetailQuery, appointmentKeys, useAppointmentsByStatuses } from "@/lib/queries/appointments";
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
  // Hôm nay theo múi giờ cửa hàng và mốc “bây giờ” để tách lịch sắp tới / đã qua giờ, cố định trong lần mở màn
  // (như CW-08).
  const [today] = useState(getStoreToday);
  const [openedAt] = useState(Date.now);
  const ongoing = useAppointmentsByStatuses(ONGOING_STATUSES, ONGOING_PARAMS);
  const pets = usePets(PET_LIST_PARAMS);
  // Yêu cầu chi phí mới chỉ phát sinh lúc tiếp nhận (UF-10): tải chi tiết các lịch `Received` (thường chỉ 1 – 2 lịch)
  // để biết lịch nào đang chờ khách xác nhận. Cùng khóa và cùng cách tải với CW-09 nên dùng chung dữ liệu đã tải.
  const received = ongoing.items.filter((item) => item.status === "Received");
  const details = useQueries({
    queries: received.map((item) => appointmentDetailQuery(queryClient, item.appointmentId)),
  });
  const pendingById = new Map<string, CostConfirmation>();
  for (const detail of details) {
    const pending = detail.data?.pendingCostConfirmation;
    // Chỉ tính yêu cầu còn hạn lúc tải (backend có thể chưa kịp đổi trạng thái yêu cầu đã quá 30 phút). Yêu cầu hết
    // hạn khi đang xem thì đồng hồ về 0 gọi tải lại; lần tải sau đã quá hạn nên bị bỏ.
    if (detail.data && pending?.status === "Pending" && Date.parse(pending.expiresAt) > detail.dataUpdatedAt) {
      pendingById.set(detail.data.appointmentId, pending);
    }
  }

  // Chờ cả chi tiết các lịch `Received` để thẻ không hiện lịch khác trước rồi mới nhảy sang lịch có chi phí chờ.
  const loading = ongoing.isPending || details.some((detail) => detail.isPending);
  const appointment =
    loading || ongoing.error
      ? null
      : pickHighlightAppointment(ongoing.items, new Set(pendingById.keys()), openedAt);
  if (!appointment) return null;

  const pet = pets.data?.items.find((item) => item.petId === appointment.petId) ?? null;
  const petName = appointment.petName ?? pet?.name ?? "Thú cưng";
  const onSite = isOnSite(appointment);
  const pending = pendingById.get(appointment.appointmentId);
  const href = ROUTES.appointmentDetail(appointment.appointmentId);

  return (
    <div className="relative z-10 rounded-[14px] bg-white p-[18px] text-ink">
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
          <Alert tone="warn" className="mt-3 px-3! py-2.5! text-sm leading-[18px]">
            Cần bạn xác nhận chi phí mới{" "}
            <span className="ml-1 inline-block">
              <Countdown
                expiresAt={pending.expiresAt}
                onExpire={() => void queryClient.invalidateQueries({ queryKey: appointmentKeys.all })}
              />
            </span>
          </Alert>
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

