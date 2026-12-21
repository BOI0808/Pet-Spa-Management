"use client";

import { useForm } from "react-hook-form";
import { ErrorAlert } from "@/components/feedback/error-alert";
import { useToast } from "@/components/feedback/toast";
import { Icon } from "@/components/icons";
import { PageHeader } from "@/components/layout/page-header";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardFooter, CardHeader } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/field";
import { Tag } from "@/components/ui/tag";
import type { Me } from "@/lib/api/types";
import { useSession } from "@/lib/auth/use-session";
import { formatPhone, getInitials } from "@/lib/format";
import { useUpdateFullName } from "@/lib/queries/me";
import { STAFF_ROLE_LABELS } from "@/lib/staff-role";
import { validateFullName } from "@/lib/validation";

function ProfileForm({ me, roleLabel }: { me: Me; roleLabel: string }) {
  const { showSuccess } = useToast();
  const update = useUpdateFullName(me.userId);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<{ fullName: string }>({
    defaultValues: { fullName: me.fullName ?? "" },
    mode: "onTouched",
  });

  const onSubmit = handleSubmit(({ fullName }) => {
    if (update.isPending) return;
    update.mutate(fullName.trim(), {
      onSuccess: (_, savedName) => {
        reset({ fullName: savedName });
        showSuccess("Đã lưu thông tin cá nhân");
      },
    });
  });

  function handleCancel() {
    reset({ fullName: me.fullName ?? "" });
    update.reset();
  }

  return (
    <Card>
      <CardHeader title="Thông tin của bạn" />
      <form noValidate onSubmit={onSubmit}>
        <CardBody className="grid grid-cols-2 gap-x-5 gap-y-4 max-[640px]:grid-cols-1">
          <ErrorAlert error={update.error} className="col-span-full" />
          <Field id="profile-full-name" label="Họ tên" required error={errors.fullName?.message} className="col-span-full">
            {(control) => (
              <Input
                {...control}
                {...register("fullName", { validate: validateFullName })}
                autoComplete="name"
                maxLength={150}
                readOnly={update.isPending}
              />
            )}
          </Field>
          <Field id="profile-phone" label="Số điện thoại" hint="Đây là số điện thoại dùng để đăng nhập.">
            {(control) => <Input {...control} type="tel" value={formatPhone(me.userName)} readOnly className="read-only:bg-mist" />}
          </Field>
          <Field id="profile-role" label="Vai trò" hint="Do quản lý thiết lập.">
            {(control) => <Input {...control} value={roleLabel} readOnly className="read-only:bg-mist" />}
          </Field>
        </CardBody>
        <CardFooter>
          <Button variant="ghost" onClick={handleCancel} disabled={update.isPending}>
            Hủy bỏ
          </Button>
          <Button type="submit" variant="primary" className="ml-auto" loading={update.isPending}>
            Lưu thay đổi
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}

export function ProfileScreen() {
  const { me, logout, isLoggingOut } = useSession();
  if (!me?.staffRole) return null;

  const name = me.fullName || me.userName;
  const roleLabel = STAFF_ROLE_LABELS[me.staffRole];

  return (
    <>
      <PageHeader title="Hồ sơ cá nhân" description="Cập nhật họ tên và xem thông tin tài khoản của bạn." />
      <div className="grid grid-cols-[minmax(0,1fr)_360px] items-start gap-6 max-[1180px]:grid-cols-1">
        <ProfileForm key={me.userId} me={me} roleLabel={roleLabel} />
        <aside className="flex min-w-0 flex-col gap-4">
          <Card className="flex items-center gap-4 p-5">
            <Avatar initials={getInitials(name) || "NV"} size="lg" />
            <div className="min-w-0">
              <h2 className="mb-1.5 break-words">{name}</h2>
              <Tag tone="warn">{roleLabel}</Tag>
            </div>
          </Card>
          <Button variant="quiet" onClick={logout} loading={isLoggingOut}>
            <Icon name="logout" />
            Đăng xuất
          </Button>
        </aside>
      </div>
    </>
  );
}
