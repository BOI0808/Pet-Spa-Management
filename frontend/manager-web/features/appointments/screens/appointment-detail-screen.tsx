"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ErrorAlert } from "@/components/feedback/error-alert";
import { ForbiddenState } from "@/components/feedback/forbidden-state";
import { NotFoundState } from "@/components/feedback/not-found-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { isForbiddenError, toApiError } from "@/lib/api/errors";
import { formatAppointmentCode } from "@/lib/format";
import { useAppointmentDetail } from "@/lib/queries/appointments";
import { ROUTES } from "@/lib/routes";
import { AppointmentHeaderCard } from "../components/appointment-header-card";
import { AppointmentInformationCard } from "../components/appointment-information-card";
import { AppointmentLifecycleCard } from "../components/appointment-lifecycle-card";
import { AppointmentPaymentsCard } from "../components/appointment-payments-card";
import { AppointmentPhotosCard } from "../components/appointment-photos-card";
import { AppointmentServicesCard } from "../components/appointment-services-card";
import { AppointmentStatusCard } from "../components/appointment-status-card";
import { hasStatusUpdateStep } from "../status-update";

/**
 * MW-05 Chi tiết lịch hẹn (quản lý) – `/lich-hen/[appointmentId]`. Thẻ 148 làm vùng 1 (đầu trang + nút Hủy lịch, Đổi lịch);
 * thẻ 147 làm vùng 2 (vòng đời), 3 (dịch vụ và tiến độ, chỉ spa), 4 (ảnh minh chứng, chỉ spa); thẻ 149 làm vùng 7 (cập nhật trạng thái, cột phải).
 * Chi tiết tải lại 30 giây/lần khi lịch đang Đã tiếp nhận hoặc Đang thực hiện để tiến độ và ảnh mới hiện ra.
 */
export function AppointmentDetailScreen() {
  const { appointmentId } = useParams<{ appointmentId: string }>();
  const isValidId = /^(?:[0-9a-f]{32}|[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})$/i.test(appointmentId);
  const query = useAppointmentDetail(appointmentId, { live: true, enabled: isValidId });
  const backLink = (
    <Link href={ROUTES.appointments} className="font-semibold text-lagoon-700 underline">
      Lịch hẹn
    </Link>
  );

  if (!isValidId) return (
    <NotFoundState title="Mã lịch hẹn không hợp lệ" description="Về danh sách để mở đúng lịch cần xem." action={backLink} />
  );

  return (
    <>
      <nav aria-label="Đường dẫn" className="mb-4 text-muted">
        {backLink} › {formatAppointmentCode(appointmentId)}
      </nav>

      {query.data ? (
        <div className="flex flex-col gap-4">
          <AppointmentHeaderCard appointment={query.data} />
          <AppointmentLifecycleCard appointment={query.data} />
          {/* Hai cột như `.split` của ui-demo (cột phải 360px, một cột từ 1180px trở xuống): vùng 3, 4 bên trái, vùng 7 bên phải.
              Lịch không còn bước kế tiếp (Chờ xác nhận, Hoàn tất, Đã hủy) giữ một cột như trước để không bỏ trống cột phải. */}
          <div className={hasStatusUpdateStep(query.data) ? "grid grid-cols-[minmax(0,1fr)_360px] items-start gap-4 max-[1180px]:grid-cols-1" : undefined}>
            <div className="flex min-w-0 flex-col gap-4">
              <AppointmentInformationCard appointment={query.data} />
              {query.data.type === "Spa" && (
                <>
                  <AppointmentServicesCard appointment={query.data} />
                  <AppointmentPhotosCard appointment={query.data} />
                </>
              )}
              <AppointmentPaymentsCard appointment={query.data} />
            </div>
            {hasStatusUpdateStep(query.data) && (
              <aside aria-label="Cập nhật trạng thái" className="col-start-2 flex min-w-0 flex-col gap-4 max-[1180px]:col-start-1">
                <AppointmentStatusCard appointment={query.data} />
              </aside>
            )}
          </div>
        </div>
      ) : query.isError ? (
        isForbiddenError(query.error) ? (
          <ForbiddenState />
        ) : toApiError(query.error).status === 404 ? (
          <NotFoundState title="Không tìm thấy lịch hẹn" action={backLink} />
        ) : (
          <div className="flex flex-col items-start gap-3">
            <ErrorAlert error={query.error} className="w-full" />
            <Button onClick={() => void query.refetch()}>Thử lại</Button>
          </div>
        )
      ) : (
        <Skeleton className="h-[112px] rounded-[14px]" />
      )}
    </>
  );
}
