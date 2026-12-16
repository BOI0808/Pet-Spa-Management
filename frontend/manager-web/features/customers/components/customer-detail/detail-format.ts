import type { CustomerPet, CustomerRecentAppointment } from "@/lib/api/types";
import { formatDate, formatDayMonth, formatWeight } from "@/lib/format";
import { SIZE_GROUP_LABELS, SPECIES_LABELS } from "@/lib/labels";
import { toStoreDate, toStoreTime } from "@/lib/time";

/** Mốc thời gian theo múi giờ cửa hàng: “10:40, 01/10/2026” (UI demo MW-14). */
export function formatDateTime(iso: string) {
  return `${toStoreTime(iso)}, ${formatDate(toStoreDate(iso))}`;
}

/** Dòng phụ của một thú cưng: “Chó Poodle, 9,0 kg, nhóm Nhỏ”; thiếu giống thì chỉ có loài. */
export function formatPetSummary(pet: CustomerPet) {
  const kind = pet.breed ? `${SPECIES_LABELS[pet.species]} ${pet.breed}` : SPECIES_LABELS[pet.species];
  return `${kind}, ${formatWeight(pet.weightKg)}, nhóm ${SIZE_GROUP_LABELS[pet.sizeGroup]}`;
}

/**
 * Cột “Thời gian” của bảng Lịch hẹn gần đây, cùng cách hiển thị với MW-03: spa “06/10/2026” + “09:00 – 11:00”;
 * lưu trú “09/10, 08:00” + “đến 11/10, 17:00”.
 */
export function formatRecentSchedule({ type, startAt, endAt }: CustomerRecentAppointment) {
  if (type === "Spa") {
    return {
      primary: formatDate(toStoreDate(startAt)),
      secondary: endAt ? `${toStoreTime(startAt)} – ${toStoreTime(endAt)}` : toStoreTime(startAt),
    };
  }
  const dayTime = (iso: string) => `${formatDayMonth(toStoreDate(iso))}, ${toStoreTime(iso)}`;
  return { primary: dayTime(startAt), secondary: endAt ? `đến ${dayTime(endAt)}` : "" };
}
