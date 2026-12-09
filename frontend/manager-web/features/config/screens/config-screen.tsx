"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Alert } from "@/components/feedback/alert";
import { Card, CardBody } from "@/components/ui/card";
import { ROUTES } from "@/lib/routes";

const GROUPS = [
  { id: "booking", name: "Đặt lịch và giữ chỗ", description: "Hạn đổi hoặc hủy, mốc giờ và thời gian dọn dẹp.", href: ROUTES.workShifts, action: "Quản lý ca làm" },
  { id: "noshow", name: "Vắng mặt và khóa", description: "Số lần vắng mặt và khoảng thời gian tính khóa tự đặt lịch.", href: `${ROUTES.customers}?bookingLocked=true`, action: "Xem khách bị khóa" },
  { id: "weight", name: "Cân nặng và kích cỡ", description: "Ngưỡng phân nhóm, dung sai cân nặng và thời hạn xác nhận chi phí." },
  { id: "hotel", name: "Lưu trú", description: "Thời gian miễn phí sau giờ trả và khoảng thời gian tính mỗi lần phạt.", href: `${ROUTES.cages}?tab=pricing`, action: "Sửa mức phí trả muộn" },
] as const;

export function ConfigScreen() {
  const selected = useSearchParams().get("group");
  const group = GROUPS.find(({ id }) => id === selected) ?? GROUPS[0];

  return (
    <>
      <h1 className="mb-6">Cấu hình</h1>
      <div className="grid items-start gap-4 min-[800px]:grid-cols-[220px_minmax(0,1fr)]">
        <Card>
          <nav aria-label="Nhóm cấu hình" className="flex flex-col gap-1 p-2">
            {GROUPS.map((item) => (
              <Link
                key={item.id}
                href={`${ROUTES.config}?group=${item.id}`}
                aria-current={group.id === item.id ? "page" : undefined}
                className={`rounded-lg px-3 py-2.5 font-medium ${group.id === item.id ? "bg-lagoon-50 text-lagoon-800" : "hover:bg-mist"}`}
              >
                {item.name}
              </Link>
            ))}
          </nav>
        </Card>
        <Card>
          <CardBody>
            <h2>{group.name}</h2>
            <p className="mb-4 mt-1 text-muted">{group.description}</p>
            <Alert tone="info">Nhóm tham số này chưa mở để xem hoặc chỉnh sửa trên web quản lý.</Alert>
            {"href" in group && (
              <Link href={group.href} className="mt-4 inline-block font-semibold text-lagoon-700 underline">
                {group.action}
              </Link>
            )}
          </CardBody>
        </Card>
      </div>
    </>
  );
}
