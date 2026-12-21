"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ErrorAlert } from "@/components/feedback/error-alert";
import { Icon } from "@/components/icons";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import type { WorkShift } from "@/lib/api/types";
import { formatDayMonth, formatWeekdayShort, getInitials } from "@/lib/format";
import { useStaff } from "@/lib/queries/staff";
import { useWorkShiftsOfWeek } from "@/lib/queries/work-shifts";
import { ROUTES } from "@/lib/routes";
import { addStoreDays, getStoreToday, isStoreDate, toStoreIso, toStoreTime } from "@/lib/time";
import { WorkShiftEditor } from "../components/work-shift-editor";

function monday(date: string) {
  const day = new Date(`${date}T00:00:00Z`).getUTCDay();
  return addStoreDays(date, -((day + 6) % 7));
}

function getShiftsOnDay(shifts: WorkShift[], date: string) {
  const start = Date.parse(toStoreIso(date, "00:00"));
  const end = Date.parse(toStoreIso(addStoreDays(date, 1), "00:00"));
  return shifts.flatMap((shift) => {
    const shiftStart = Date.parse(shift.shiftStart);
    const shiftEnd = Date.parse(shift.shiftEnd);
    if (shiftStart >= end || shiftEnd <= start) return [];
    const from = shiftStart < start ? "00:00" : toStoreTime(shift.shiftStart);
    const to = shiftEnd >= end ? "24:00" : toStoreTime(shift.shiftEnd);
    return [{ shift, label: `${from} – ${to}` }];
  });
}

export function WorkShiftsScreen() {
  const router = useRouter();
  const param = useSearchParams().get("week");
  const today = getStoreToday();
  const week = monday(param && isStoreDate(param) ? param : today);
  const days = Array.from({ length: 7 }, (_, index) => addStoreDays(week, index));
  const [editing, setEditing] = useState<{ week: string; shift: WorkShift | null } | null>(null);
  const editor = editing?.week === week ? editing : null;
  const staffQuery = useStaff();
  const shiftQuery = useWorkShiftsOfWeek(week);
  const staff = staffQuery.data?.items.filter((item) => item.isActive && item.staffRole === "SpaStaff") ?? [];
  const error = staffQuery.error ?? shiftQuery.error;
  const loading = staffQuery.isPending || shiftQuery.isPending;

  function openWeek(next: string) {
    setEditing(null);
    router.push(`${ROUTES.workShifts}?week=${next}`, { scroll: false });
  }

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1>Lịch làm việc nhân viên spa</h1>
          <p className="mt-1 text-muted">Ca làm quyết định mốc giờ còn chỗ và nhân viên được đề xuất.</p>
        </div>
        <Button variant="primary" disabled={staff.length === 0} onClick={() => setEditing({ week, shift: null })}>
          <Icon name="plus" /> Thêm ca
        </Button>
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-2.5">
        <Button variant="secondary" onClick={() => openWeek(addStoreDays(week, -7))}>Tuần trước</Button>
        <p className="font-semibold" aria-live="polite">Tuần {formatDayMonth(week)} – {formatDayMonth(days[6])}/{days[6].slice(0, 4)}</p>
        <Button variant="secondary" onClick={() => openWeek(addStoreDays(week, 7))}>Tuần sau</Button>
      </div>

      {error ? (
        <div className="space-y-3">
          <ErrorAlert error={error} />
          <Button onClick={() => { void staffQuery.refetch(); void shiftQuery.refetch(); }}>Thử lại</Button>
        </div>
      ) : loading ? (
        <Skeleton className="h-44 w-full" />
      ) : staff.length === 0 ? (
        <Card><EmptyState icon="staff-badge" title="Chưa có nhân viên spa đang hoạt động" description="Thêm nhân viên ở mục Nhân viên để phân ca." /></Card>
      ) : (
        <div className="space-y-4">
          <Card>
            <div className="overflow-x-auto rounded-t-2xl">
              <table className="w-full min-w-[760px] border-separate border-spacing-0 text-sm">
                <thead className="bg-mist text-muted">
                  <tr>
                    <th scope="col" className="p-3 text-left">Nhân viên spa</th>
                    {days.map((day) => (
                      <th scope="col" key={day} className="min-w-20 whitespace-nowrap p-3">
                        <span className={day === today ? "text-lagoon-800" : undefined}>{formatWeekdayShort(day)} · {formatDayMonth(day)}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {staff.map((member) => {
                    const shifts = (shiftQuery.data ?? []).filter((shift) => shift.staffId === member.staffId);
                    return (
                      <tr key={member.staffId}>
                        <th scope="row" className="border-t border-line-soft p-3 text-left">
                          <span className="flex items-center gap-2"><Avatar initials={getInitials(member.fullName)} tone="teal" /> {member.fullName}</span>
                        </th>
                        {days.map((day) => {
                          const dayShifts = getShiftsOnDay(shifts, day);
                          return (
                            <td key={day} className="border-t border-line-soft px-1.5 py-2 text-center align-middle">
                              {dayShifts.length === 0 ? <span aria-label="Không có ca" className="text-muted">—</span> : dayShifts.map(({ shift, label }) => (
                                <button
                                  key={shift.shiftId}
                                  type="button"
                                  aria-label={`Sửa ca ${member.fullName}, ${formatDayMonth(day)}, ${label}`}
                                  aria-pressed={editor?.shift?.shiftId === shift.shiftId}
                                  onClick={() => setEditing({ week, shift })}
                                  className={`my-0.5 inline-flex min-h-9 items-center whitespace-nowrap rounded-lg border px-2 text-xs font-semibold text-lagoon-800 ${editor?.shift?.shiftId === shift.shiftId ? "border-lagoon bg-lagoon-100" : "border-transparent bg-lagoon-50 hover:border-lagoon"}`}
                                >
                                  {label}
                                </button>
                              ))}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="border-t border-line-soft px-4 py-3 text-sm text-muted">Giờ cửa hàng. Dấu “—” là ngày không có ca.</p>
          </Card>

          {editor ? (
            <WorkShiftEditor
              key={editor.shift?.shiftId ?? week}
              staff={staff}
              shift={editor.shift}
              startOn={days.includes(today) ? today : week}
              onClose={(savedOn) => savedOn && monday(savedOn) !== week ? openWeek(monday(savedOn)) : setEditing(null)}
            />
          ) : (
            <Card>
              <CardBody>
                <h2>Phân ca theo tuần</h2>
                <p className="mt-1 text-muted">Chọn một ca trong bảng để sửa hoặc bấm Thêm ca để phân công giờ làm mới.</p>
              </CardBody>
            </Card>
          )}
        </div>
      )}
    </>
  );
}
