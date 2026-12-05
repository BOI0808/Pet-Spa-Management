"use client";

import { Icon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { useSession } from "@/lib/auth/use-session";
import { validatePhone } from "@/lib/validation";

export default function ProfilePage() {
  const { me, logout } = useSession();
  if (!me) return null;

  const usesPhoneNumber = validatePhone(me.userName) === true;
  const fields = [
    ["Họ tên", me.fullName || "Chưa có thông tin"],
    ["Số điện thoại", me.phone || (usesPhoneNumber ? me.userName : "Chưa có số điện thoại")],
    ...(usesPhoneNumber ? [] : [["Tên đăng nhập", me.userName]]),
    ["Email", me.email || "Chưa có email"],
  ];

  return (
    <>
      <h1 className="mb-6">Hồ sơ cá nhân</h1>
      <Card className="max-w-xl">
        <CardBody>
          <div className="mb-5 flex items-center gap-3">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-lagoon-800 text-white">
              <Icon name="user" />
            </span>
            <div className="min-w-0">
              <h2 className="break-words">{me.fullName || me.userName}</h2>
              <p className="text-muted">Quản lý cửa hàng</p>
            </div>
          </div>
          <dl className="divide-y divide-line-soft border-y border-line-soft">
            {fields.map(([label, value]) => (
              <div key={label} className="py-3">
                <dt className="text-sm text-muted">{label}</dt>
                <dd className="break-words font-medium">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm text-muted">Hệ thống hiện chưa hỗ trợ cập nhật email cho tài khoản quản lý.</p>
          <Button variant="secondary" className="mt-4" onClick={logout}>
            <Icon name="logout" />
            Đăng xuất khỏi tài khoản
          </Button>
        </CardBody>
      </Card>
    </>
  );
}
