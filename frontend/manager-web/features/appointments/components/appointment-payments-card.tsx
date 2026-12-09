"use client";

import { useRef, useState } from "react";
import { PaymentStatusBadge } from "@/components/domain/status-badge";
import { ErrorAlert } from "@/components/feedback/error-alert";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CounterPaymentDialog } from "@/features/payments/components/counter-payment-dialog";
import { getStayPaymentHold } from "@/features/payments/eligibility";
import type { AppointmentDetail, Payment } from "@/lib/api/types";
import { formatMoney } from "@/lib/format";
import { PAYMENT_KIND_LABELS, PAYMENT_METHOD_LABELS } from "@/lib/labels";
import { useAppointmentPayments } from "@/lib/queries/appointments";
import { toStoreDate, toStoreTime } from "@/lib/time";
import { formatStoreDate } from "../schedule";

export const APPOINTMENT_PAYMENTS_ANCHOR = "appointment-payments";

export function AppointmentPaymentsCard({ appointment }: { appointment: AppointmentDetail }) {
  const query = useAppointmentPayments(appointment.appointmentId);
  const [recording, setRecording] = useState<Payment | null>(null);
  const section = useRef<HTMLDivElement>(null);

  return (
    <div id={APPOINTMENT_PAYMENTS_ANCHOR} ref={section} tabIndex={-1} className="scroll-mt-4 rounded-[14px]">
      <Card>
        <CardHeader title="Thanh toán của lịch hẹn" />
        <CardBody>
          {query.isPending ? <Skeleton className="h-10 w-full" />
            : query.isError ? (
              <div className="space-y-3">
                <ErrorAlert error={query.error} />
                <Button onClick={() => void query.refetch()}>Thử lại</Button>
              </div>
            ) : query.data.length === 0 ? <p className="text-muted">Lịch hẹn chưa có khoản thanh toán.</p>
            : (
              <ul className="divide-y divide-line-soft">
                {query.data.map((payment) => {
                  const blocked = getStayPaymentHold(payment, appointment);
                  return (
                    <li key={payment.paymentId} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                      <div>
                        <p className="font-semibold">{PAYMENT_KIND_LABELS[payment.kind]} · {formatMoney(payment.amount)}</p>
                        {payment.method && <p className="text-sm text-muted">{PAYMENT_METHOD_LABELS[payment.method]}
                          {payment.paidAt && <> · {toStoreTime(payment.paidAt)}, {formatStoreDate(toStoreDate(payment.paidAt))}</>}
                        </p>}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <PaymentStatusBadge status={payment.status} />
                        {payment.status === "Unpaid" && (blocked
                          ? <span className="text-sm text-muted">{blocked}</span>
                          : <Button variant="secondary" size="sm" onClick={() => setRecording(payment)}>Ghi nhận {PAYMENT_KIND_LABELS[payment.kind].toLocaleLowerCase("vi-VN")}</Button>)}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
        </CardBody>
      </Card>
      {recording && (
        <CounterPaymentDialog
          payment={recording}
          onRecorded={() => requestAnimationFrame(() => section.current?.focus())}
          onClose={() => setRecording(null)}
        />
      )}
    </div>
  );
}
