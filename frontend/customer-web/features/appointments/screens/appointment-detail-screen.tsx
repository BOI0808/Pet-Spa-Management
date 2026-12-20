"use client";

// CW-09 Chi tiết lịch hẹn: theo dõi trạng thái (vùng 1, 2, 4, 6, 7), đổi/hủy (vùng 8, D1 – [112]),
// ảnh trước/sau (vùng 5 – [113]), xác nhận chi phí mới (vùng 3, D2 – [114]),
// thanh toán trực tuyến và kết quả (vùng 7 nút, vùng 9, D3 – [116]) – UI-Screens.md
import { useParams, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Lifecycle } from "@/components/domain/lifecycle";
import { PetAvatar } from "@/components/domain/pet-avatar";
import { StatusBadge } from "@/components/domain/status-badge";
import { Alert } from "@/components/feedback/alert";
import { ErrorAlert } from "@/components/feedback/error-alert";
import { ForbiddenState } from "@/components/feedback/forbidden-state";
import { NotFoundState } from "@/components/feedback/not-found-state";
import { Icon } from "@/components/icons";
import { Breadcrumb } from "@/components/layout/page-header";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { isForbiddenError } from "@/lib/api/errors";
import type { AppointmentDetail, Payment, Pet } from "@/lib/api/types";
import { formatAppointmentCode } from "@/lib/format";
import { useAppointment, useAppointmentPayments } from "@/lib/queries/appointments";
import { usePet } from "@/lib/queries/pets";
import { ROUTES } from "@/lib/routes";
import { toStoreTime } from "@/lib/time";
import {
  cancelReasonText,
  findPayment,
  formatLongDate,
  formatSlotRange,
  formatTimeOnDate,
  lifecycleSteps,
} from "../appointments";
import { AppointmentInfoCard, HotelStayCard, PaymentCard, SpaServicesCard } from "../components/appointment-detail-cards";
import { ChangeCancelCard } from "../components/change-cancel-card";
import { CostConfirmationBanner } from "../components/cost-confirmation-banner";
import { OnlinePaymentDialog } from "../components/online-payment-dialog";
import { PaymentResultCard, usePaymentReturnCheck } from "../components/payment-result-card";
import { PhotosCard } from "../components/photos-card";
import { PAYMENT_RETURN_PARAM, PAYMENT_RETURN_VALUE } from "../online-payment";

/** Bố cục 2 cột (`.split` của ui-demo): nội dung chính trái, thẻ phụ phải 360px; dưới 1180px còn 1 cột. */
const splitClass = "grid grid-cols-[minmax(0,1fr)_360px] items-start gap-6 max-[1180px]:grid-cols-1";

/** “Mã LH-…. Thứ ba 06/10/2026, 09:00 – 11:00.” / “Mã LH-…. Nhận 08:00 thứ sáu 09/10/2026, trả 17:00 chủ nhật 11/10/2026.” */
function headerDescription(appointment: AppointmentDetail) {
  const code = `Mã ${formatAppointmentCode(appointment.appointmentId)}.`;
  if (appointment.type === "Spa" && appointment.slotStart) {
    return `${code} ${formatLongDate(appointment.slotStart)}, ${formatSlotRange(appointment)}.`;
  }
  if (appointment.plannedCheckIn && appointment.plannedCheckOut) {
    const checkIn = `${toStoreTime(appointment.plannedCheckIn)} ${formatLongDate(appointment.plannedCheckIn).toLocaleLowerCase("vi-VN")}`;
    const checkOut = `${toStoreTime(appointment.plannedCheckOut)} ${formatLongDate(appointment.plannedCheckOut).toLocaleLowerCase("vi-VN")}`;
    return `${code} Nhận ${checkIn}, trả ${checkOut}.`;
  }
  return code;
}

function DetailHeader({ appointment, pet }: { appointment: AppointmentDetail; pet: Pet | null }) {
  const petName = appointment.petName ?? pet?.name ?? "thú cưng";
  return (
    <div className="mb-6 flex items-center gap-4 max-[640px]:items-start">
      <PetAvatar species={pet?.species ?? null} size="xl" className="max-[640px]:size-[72px]" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="break-words">
            {appointment.type === "Spa" ? "Lịch spa" : "Lịch lưu trú"} của {petName}
          </h1>
          <StatusBadge status={appointment.status} size="lg" />
        </div>
        <p className="mt-1 text-muted">{headerDescription(appointment)}</p>
      </div>
    </div>
  );
}

type DetailViewProps = {
  appointment: AppointmentDetail;
  pet: Pet | null;
  /** Vừa quay về từ cổng thanh toán (`?payment=return`). */
  isPaymentReturn: boolean;
};

function AppointmentDetailView({ appointment, pet, isPaymentReturn }: DetailViewProps) {
  const isCancelled = appointment.status === "Cancelled";
  const petName = appointment.petName ?? pet?.name ?? "bé";
  // CW-09·D3 mở từ nút ở vùng 7 hoặc nút “Thử lại” ở vùng 9; luôn lấy khoản spa mới nhất trong bộ nhớ đệm.
  const [payOpen, setPayOpen] = useState(false);
  const payments = useAppointmentPayments(appointment.appointmentId);
  const spaPayment: Payment | undefined = findPayment(payments.data, "Spa");
  const canPayOnline =
    appointment.type === "Spa" && appointment.status === "Completed" && spaPayment?.status === "Unpaid";
  const showPaymentResult = isPaymentReturn && appointment.type === "Spa";
  const paymentCheck = usePaymentReturnCheck(appointment.appointmentId, showPaymentResult);
  // Vùng 7 ẩn nút khi vùng 9 đang kiểm tra (tránh trả lần hai lúc webhook chưa về) hoặc đang có nút “Thử lại”
  // (mỗi màn một nút chính). Kết quả thành công thì khoản đã `Paid`, vùng 7 tự không có nút.
  const hidePayButton =
    showPaymentResult && (paymentCheck.state === "checking" || (paymentCheck.state === "unpaid" && canPayOnline));
  return (
    <>
      <Breadcrumb
        items={[
          { label: "Lịch hẹn của tôi", href: ROUTES.appointments },
          { label: formatAppointmentCode(appointment.appointmentId) },
        ]}
      />
      {/* Vùng 9 – kết quả thanh toán khi quay về từ cổng (UF-11); chỉ lịch spa mới thanh toán trực tuyến. */}
      {showPaymentResult && (
        <PaymentResultCard
          appointment={appointment}
          state={paymentCheck.state}
          spaPayment={paymentCheck.spaPayment}
          canPayOnline={canPayOnline}
          onRecheck={paymentCheck.recheck}
          onRetry={() => setPayOpen(true)}
        />
      )}
      <DetailHeader appointment={appointment} pet={pet} />

      {/* Vùng 2 – vòng đời */}
      <Card className="mb-4">
        <CardBody>
          <Lifecycle label="Tiến trình lịch hẹn" steps={lifecycleSteps(appointment)} />
        </CardBody>
      </Card>

      {/* Vùng 3 – xác nhận chi phí mới (FR-EXE-11, BR-23) */}
      <CostConfirmationBanner appointment={appointment} pet={pet} />

      {/* Vùng 8 (phần lịch đã hủy) */}
      {isCancelled && (
        <Alert tone="neutral" className="mb-4">
          {appointment.cancelledAt ? `Lịch hẹn đã hủy lúc ${formatTimeOnDate(appointment.cancelledAt)}. ` : "Lịch hẹn đã hủy. "}
          Lý do: <b>{cancelReasonText(appointment.cancelReason)}</b>.
        </Alert>
      )}

      <div className={splitClass}>
        <div className="flex min-w-0 flex-col gap-4">
          {appointment.type === "Spa" ? (
            <>
              <SpaServicesCard appointment={appointment} pet={pet} />
              {/* Vùng 5 – ảnh trước và sau (FR-EXE-09) */}
              <PhotosCard appointment={appointment} />
            </>
          ) : (
            <HotelStayCard appointment={appointment} pet={pet} />
          )}
        </div>
        <aside className="flex min-w-0 flex-col gap-4">
          <AppointmentInfoCard appointment={appointment} pet={pet} />
          <PaymentCard
            appointment={appointment}
            pet={pet}
            onPayOnline={hidePayButton ? undefined : () => setPayOpen(true)}
          />
          {/* Vùng 8 – đổi hoặc hủy (FR-CHG-01, FR-CHG-02) */}
          <ChangeCancelCard appointment={appointment} />
          {isCancelled && appointment.type === "Spa" && (
            <ButtonLink href={ROUTES.spaBookingForPet(appointment.petId)} variant="secondary">
              <Icon name="calendar-plus" />
              Đặt lại lịch cho {petName}
            </ButtonLink>
          )}
        </aside>
      </div>

      {/* CW-09·D3 – thanh toán trực tuyến (FR-PAY-03) */}
      {spaPayment && (
        <OnlinePaymentDialog
          open={payOpen}
          appointment={appointment}
          payment={spaPayment}
          petName={petName}
          canPay={canPayOnline}
          onClose={() => setPayOpen(false)}
        />
      )}
    </>
  );
}

export function AppointmentDetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Đang tải">
      <Skeleton className="mb-4 h-4 w-48" />
      <div className="mb-6 flex items-center gap-4">
        <Skeleton className="size-24 rounded-[28px]" />
        <div className="flex-1">
          <Skeleton className="h-8 w-64 max-w-full" />
          <Skeleton className="mt-2 h-4 w-80 max-w-full" />
        </div>
      </div>
      <Skeleton className="mb-4 h-24 w-full rounded-[14px]" />
      <div className={splitClass}>
        <Skeleton className="h-56 w-full rounded-[14px]" />
        <Skeleton className="h-56 w-full rounded-[14px]" />
      </div>
    </div>
  );
}

export function AppointmentDetailScreen() {
  const { appointmentId } = useParams<{ appointmentId: string }>();
  const searchParams = useSearchParams();
  const isPaymentReturn = searchParams.get(PAYMENT_RETURN_PARAM) === PAYMENT_RETURN_VALUE;
  const appointment = useAppointment(appointmentId, { live: true });
  // GET /pets/{id} (không phải GET /pets) để lịch cũ của hồ sơ đã gỡ vẫn có loài, giống và giá.
  // Lỗi thì vẫn hiện lịch với tên từ `petName`, không có giá theo loài.
  const petId = appointment.data?.petId ?? "";
  const petQuery = usePet(petId, { enabled: petId !== "" });

  if (appointment.isPending) return <AppointmentDetailSkeleton />;

  if (appointment.isError) {
    // Lịch của khách khác → 403, không hiện thông tin (FR-BOOK-04, BR-16).
    if (isForbiddenError(appointment.error)) return <ForbiddenState />;
    if (appointment.error.status === 404 || appointment.error.status === 400) {
      return (
        <NotFoundState
          title="Không tìm thấy lịch hẹn"
          action={<ButtonLink href={ROUTES.appointments}>Về lịch hẹn của tôi</ButtonLink>}
        />
      );
    }
    return (
      <div className="flex flex-col items-start gap-3">
        <ErrorAlert error={appointment.error} className="w-full" />
        <Button onClick={() => void appointment.refetch()}>Thử lại</Button>
      </div>
    );
  }

  const pet = petQuery.data ?? null;
  return <AppointmentDetailView appointment={appointment.data} pet={pet} isPaymentReturn={isPaymentReturn} />;
}
