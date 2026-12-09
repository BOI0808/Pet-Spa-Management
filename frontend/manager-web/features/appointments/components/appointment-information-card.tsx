import { Alert } from "@/components/feedback/alert";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import type { AppointmentDetail } from "@/lib/api/types";
import { formatMoney, formatWeight } from "@/lib/format";
import { SIZE_GROUP_LABELS, SPECIES_LABELS } from "@/lib/labels";
import { useCages } from "@/lib/queries/cages";
import { usePet } from "@/lib/queries/pets";
import { toStoreDate, toStoreTime } from "@/lib/time";
import { formatStoreDate } from "../schedule";

function dateTime(value: string | null | undefined) {
  return value ? `${toStoreTime(value)}, ${formatStoreDate(toStoreDate(value))}` : "Chưa ghi nhận";
}

export function AppointmentInformationCard({ appointment }: { appointment: AppointmentDetail }) {
  const pet = usePet(appointment.petId).data;
  const stay = appointment.type === "Hotel";
  const cages = useCages({ enabled: stay && !!appointment.cageId });
  const cage = cages.data?.items.find((item) => item.cageId === appointment.cageId);
  const cost = appointment.pendingCostConfirmation;
  const facts = [
    ["Khách hàng", appointment.customerName || "Chưa có thông tin"],
    ["Thú cưng", [appointment.petName, pet && SPECIES_LABELS[pet.species], pet?.breed].filter(Boolean).join(" · ") || "Chưa có thông tin"],
    ["Nhóm kích cỡ", SIZE_GROUP_LABELS[appointment.sizeGroup]],
    ["Cân nặng hồ sơ", pet?.weightKg != null ? formatWeight(pet.weightKg) : "Chưa có thông tin"],
    ["Cân nặng thực tế", appointment.actualWeightKg != null ? formatWeight(appointment.actualWeightKg) : "Chưa đối chiếu"],
    ...(stay ? [
      ["Chuồng", cage?.code ?? (appointment.cageId ? "Đã gán, chưa tải được mã" : "Chưa gán")],
      ["Nhận dự kiến", dateTime(appointment.plannedCheckIn)],
      ["Trả dự kiến", dateTime(appointment.plannedCheckOut)],
      ...(appointment.actualCheckOut ? [["Trả thực tế", dateTime(appointment.actualCheckOut)]] : []),
    ] : []),
  ];

  return (
    <Card>
      <CardHeader title={stay ? "Thông tin lưu trú" : "Thú cưng và cân nặng"} />
      <CardBody>
        <dl className="grid gap-3 sm:grid-cols-2">
          {facts.map(([label, value]) => (
            <div key={label} className="min-w-0 rounded-[10px] bg-mist p-3">
              <dt className="text-xs text-muted">{label}</dt>
              <dd className="mt-0.5 break-words font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        {cost && (
          <Alert tone="info" className="mt-4">
            Đang chờ khách xác nhận chi phí mới đến {dateTime(cost.expiresAt)}.
            {cost.newSizeGroup && <> Nhóm mới {SIZE_GROUP_LABELS[cost.newSizeGroup]}.</>}
            {cost.oldAmount != null && cost.newAmount != null && <> {formatMoney(cost.oldAmount)} → {formatMoney(cost.newAmount)}.</>}
          </Alert>
        )}
      </CardBody>
    </Card>
  );
}
