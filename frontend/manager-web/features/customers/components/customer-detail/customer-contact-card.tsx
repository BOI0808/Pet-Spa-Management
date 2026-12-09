import { Card, CardBody, CardHeader } from "@/components/ui/card";
import type { CustomerDetail } from "@/lib/api/types";
import { formatDate, formatPhone } from "@/lib/format";
import { toStoreDate } from "@/lib/time";
import { KvRow } from "./kv-row";

/** MW-14 vùng 5 (cột phải): thông tin liên hệ và loại khách. */
export function CustomerContactCard({ customer }: { customer: CustomerDetail }) {
  return (
    <Card>
      <CardHeader title="Thông tin liên hệ" />
      <CardBody>
        <dl>
          <KvRow label="Họ tên">{customer.fullName}</KvRow>
          <KvRow label="Số điện thoại" className="tabular-nums">
            {formatPhone(customer.phone)}
          </KvRow>
          <KvRow label="Email" className={customer.email ? "break-all" : "font-normal text-muted"}>
            {customer.email || "Chưa có"}
          </KvRow>
          <KvRow label="Loại khách">{customer.hasAccount ? "Có tài khoản" : "Vãng lai, lễ tân ghi nhận"}</KvRow>
          <KvRow label="Ngày tạo">{formatDate(toStoreDate(customer.createdAt))}</KvRow>
        </dl>
      </CardBody>
    </Card>
  );
}
