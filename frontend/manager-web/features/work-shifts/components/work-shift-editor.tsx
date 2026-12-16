"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { Alert } from "@/components/feedback/alert";
import { ErrorAlert } from "@/components/feedback/error-alert";
import { useToast } from "@/components/feedback/toast";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Field, Input, Select } from "@/components/ui/field";
import { createWorkShift, deleteWorkShift, updateWorkShift } from "@/lib/api/endpoints/work-shifts";
import { toApiError } from "@/lib/api/errors";
import type { StaffMember, WorkShift } from "@/lib/api/types";
import { workShiftKeys } from "@/lib/queries/work-shifts";
import { isStoreDate, toStoreDate, toStoreIso, toStoreTime } from "@/lib/time";

type Props = {
  staff: StaffMember[];
  shift: WorkShift | null;
  startOn: string;
  onClose: (savedOn?: string) => void;
};

const SHIFT_HAS_APPOINTMENTS = "Ca này còn lịch đã xác nhận. Hãy phân công lại các lịch đó trước khi rút ngắn hoặc xóa ca.";
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export function WorkShiftEditor({ staff, shift, startOn, onClose }: Props) {
  const client = useQueryClient();
  const { showSuccess } = useToast();
  const [staffId, setStaffId] = useState(shift?.staffId ?? (staff.length === 1 ? staff[0].staffId : ""));
  const [startDate, setStartDate] = useState(shift ? toStoreDate(shift.shiftStart) : startOn);
  const [endDate, setEndDate] = useState(shift ? toStoreDate(shift.shiftEnd) : startOn);
  const [startTime, setStartTime] = useState(shift ? toStoreTime(shift.shiftStart) : "");
  const [endTime, setEndTime] = useState(shift ? toStoreTime(shift.shiftEnd) : "");
  const [submitted, setSubmitted] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const start = toStoreIso(startDate, startTime);
  const end = toStoreIso(endDate, endTime);
  const staffError = submitted && !staffId ? "Vui lòng chọn nhân viên spa." : undefined;
  const startDateError = submitted && !isStoreDate(startDate) ? "Vui lòng chọn ngày bắt đầu." : undefined;
  const endDateError = submitted && !isStoreDate(endDate) ? "Vui lòng chọn ngày kết thúc." : undefined;
  const startTimeError = submitted && !TIME_PATTERN.test(startTime) ? "Vui lòng nhập giờ bắt đầu." : undefined;
  const invalidEnd = !TIME_PATTERN.test(endTime) || end <= start;
  const endTimeError = submitted && invalidEnd ? "Giờ kết thúc phải sau giờ bắt đầu." : undefined;

  const save = useMutation({
    mutationFn: () => shift
      ? updateWorkShift(shift.shiftId, { shiftStart: start, shiftEnd: end })
      : createWorkShift({ staffId, shiftStart: start, shiftEnd: end }),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: workShiftKeys.all });
      showSuccess(shift ? "Đã cập nhật ca làm." : "Đã thêm ca làm.");
      onClose(startDate);
    },
  });
  const remove = useMutation({
    mutationFn: (shiftId: string) => deleteWorkShift(shiftId),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: workShiftKeys.all });
      showSuccess("Đã xóa ca làm.");
      onClose();
    },
  });

  const saveCode = save.error ? toApiError(save.error).code : undefined;
  const removeCode = remove.error ? toApiError(remove.error).code : undefined;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    if (!staffId || !isStoreDate(startDate) || !isStoreDate(endDate) || !TIME_PATTERN.test(startTime) || invalidEnd || save.isPending || saveCode === "SHIFT_HAS_APPOINTMENTS") return;
    save.mutate();
  }

  return (
    <Card>
      <CardHeader title={shift ? "Sửa ca làm" : "Thêm ca làm"} />
      <CardBody>
        <form noValidate onSubmit={submit} onChange={() => { if (save.isError) save.reset(); }} className="space-y-4">
          {saveCode === "SHIFT_HAS_APPOINTMENTS" ? <Alert>{SHIFT_HAS_APPOINTMENTS}</Alert>
            : saveCode === "SHIFT_OVERLAP" ? <Alert>Nhân viên đã có ca trong khoảng thời gian này.</Alert>
            : <ErrorAlert error={save.error} />}

          <fieldset disabled={save.isPending} className="grid min-w-0 grid-cols-2 gap-4 border-0 p-0 max-[520px]:grid-cols-1">
            <legend className="sr-only">Thông tin ca làm</legend>
            <Field id="shift-staff" label="Nhân viên spa" required className="min-[521px]:col-span-2" error={staffError}>
              {(field) => (
                <Select {...field} value={staffId} disabled={!!shift} onChange={(event) => setStaffId(event.target.value)}>
                  <option value="">Chọn nhân viên</option>
                  {staff.map((member) => <option key={member.staffId} value={member.staffId}>{member.fullName}</option>)}
                </Select>
              )}
            </Field>
            <Field id="shift-start-date" label="Ngày bắt đầu" required error={startDateError}>
              {(field) => <Input {...field} type="date" value={startDate} onChange={(event) => {
                const next = event.target.value;
                if (startDate === endDate) setEndDate(next);
                setStartDate(next);
              }} />}
            </Field>
            <Field id="shift-start-time" label="Giờ bắt đầu" required error={startTimeError}>
              {(field) => <Input {...field} type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} />}
            </Field>
            <Field id="shift-end-date" label="Ngày kết thúc" required error={endDateError}>
              {(field) => <Input {...field} type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} />}
            </Field>
            <Field id="shift-end-time" label="Giờ kết thúc" required error={endTimeError ?? (saveCode === "SHIFT_HAS_APPOINTMENTS" ? SHIFT_HAS_APPOINTMENTS : undefined)}>
              {(field) => <Input {...field} type="time" value={endTime} onChange={(event) => setEndTime(event.target.value)} />}
            </Field>
          </fieldset>
          <div className="flex flex-wrap items-center justify-end gap-2.5">
            {shift && (
              <Button variant="danger" disabled={save.isPending} className="mr-auto" onClick={() => { remove.reset(); setConfirmDelete(true); }}>
                Xóa ca
              </Button>
            )}
            <Button variant="ghost" disabled={save.isPending} onClick={() => onClose()}>Hủy bỏ</Button>
            <Button type="submit" variant="primary" loading={save.isPending} disabled={saveCode === "SHIFT_HAS_APPOINTMENTS"}>Lưu ca</Button>
          </div>
        </form>
      </CardBody>
      {shift && confirmDelete && (
        <ConfirmDialog
          title="Xóa ca làm?"
          icon="x-circle"
          tone="danger"
          confirmLabel="Xóa ca"
          loading={remove.isPending}
          error={removeCode === "SHIFT_HAS_APPOINTMENTS" ? undefined : remove.error}
          onConfirm={() => remove.mutate(shift.shiftId)}
          onClose={() => setConfirmDelete(false)}
        >
          <p>Ca làm sẽ bị xóa khỏi lịch của nhân viên.</p>
          {removeCode === "SHIFT_HAS_APPOINTMENTS" && <Alert className="mt-3">{SHIFT_HAS_APPOINTMENTS}</Alert>}
        </ConfirmDialog>
      )}
    </Card>
  );
}
