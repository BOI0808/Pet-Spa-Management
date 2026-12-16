import { Alert } from "@/components/feedback/alert";
import { Icon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Tag } from "@/components/ui/tag";
import type { CustomerDetail } from "@/lib/api/types";
import { formatDateTime } from "./detail-format";
import { KvRow } from "./kv-row";

type CustomerBookingCardProps = {
  customer: CustomerDetail;
  /** Mở MW-09·D1 “Gỡ khóa tự đặt lịch?”. */
  onUnlockBooking: () => void;
};

/**
 * MW-14 vùng 6 (cột phải): quyền tự đặt lịch trực tuyến (FR-BOOK-06, FR-BOOK-07, BR-15). Bị khóa: thời điểm khóa, số lần vắng mặt
 * tô đỏ và nút gỡ khóa. Khách vãng lai không tự đặt lịch nên chỉ có ghi chú.
 */
export function CustomerBookingCard({ customer, onUnlockBooking }: CustomerBookingCardProps) {
  return (
    <Card>
      <CardHeader title="Đặt lịch trực tuyến" />
      <CardBody>
        {customer.hasAccount ? (
          <>
            <dl>
              <KvRow label="Trạng thái">
                {customer.isBookingLocked ? (
                  <Tag tone="warn">
                    <Icon name="lock" className="size-3.5" />
                    Bị khóa tự đặt lịch
                  </Tag>
                ) : (
                  <Tag tone="ok">Đang được tự đặt lịch</Tag>
                )}
              </KvRow>
              {customer.isBookingLocked && customer.bookingLockedAt && (
                <KvRow label="Bị khóa từ" className="tabular-nums">
                  {formatDateTime(customer.bookingLockedAt)}
                </KvRow>
              )}
              <KvRow
                label={`Vắng mặt trong ${customer.noShowWindowDays} ngày`}
                className={`tabular-nums ${customer.isBookingLocked ? "text-danger" : ""}`}
              >
                {customer.noShowCountInWindow} lần
              </KvRow>
            </dl>
            {customer.isBookingLocked && (
              <Button size="sm" className="mt-2" onClick={onUnlockBooking}>
                <Icon name="unlock" />
                Gỡ khóa tự đặt lịch
              </Button>
            )}
          </>
        ) : (
          <Alert tone="neutral">
            Khách vãng lai không có tài khoản, đặt lịch qua lễ tân tại quầy hoặc hotline. Không có thao tác khóa tài khoản.
          </Alert>
        )}
      </CardBody>
    </Card>
  );
}
