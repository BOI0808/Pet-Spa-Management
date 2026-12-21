"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { Icon, type IconName } from "@/components/icons";
import { useSession } from "@/lib/auth/use-session";
import { usePendingAppointments, usePendingCount } from "@/lib/queries/appointments";
import { ROUTES } from "@/lib/routes";
import { Dropdown, dropdownItemClass } from "./dropdown";

type NavItem = {
  href: string;
  label: string;
  icon: IconName;
  /** Mục hiện số lịch chờ xác nhận (UI-Screens 2.1 vùng C). */
  showsPendingCount?: boolean;
};

const MAIN_ITEMS: NavItem[] = [
  { href: ROUTES.dashboard, label: "Tổng quan", icon: "dashboard" },
  { href: ROUTES.appointments, label: "Lịch hẹn", icon: "calendar" },
  { href: ROUTES.pending, label: "Chờ xác nhận", icon: "clipboard-pending", showsPendingCount: true },
  { href: ROUTES.services, label: "Dịch vụ", icon: "scissors" },
  { href: ROUTES.staff, label: "Nhân viên", icon: "staff-badge" },
  { href: ROUTES.customers, label: "Khách hàng", icon: "users" },
];

const MORE_ITEMS: NavItem[] = [
  { href: ROUTES.cages, label: "Chuồng & giá", icon: "kennel" },
  { href: ROUTES.workShifts, label: "Lịch làm việc", icon: "calendar-clock" },
  { href: ROUTES.payments, label: "Thanh toán", icon: "wallet" },
  { href: ROUTES.config, label: "Cấu hình", icon: "sliders" },
];

function isUnder(pathname: string | null, base: string) {
  if (!pathname) return false;
  // "/" là MW-02 Tổng quan, không phải tiền tố của mọi màn.
  if (base === ROUTES.dashboard) return pathname === base;
  return pathname === base || pathname.startsWith(`${base}/`);
}

function navItemClass(active: boolean) {
  const state = active
    ? "border-lagoon font-semibold text-ink"
    : "border-transparent font-medium text-ink-2 hover:text-lagoon";
  return `inline-flex h-16 items-center gap-2 whitespace-nowrap border-b-2 px-3 pt-0.5 text-sm focus-visible:-outline-offset-2 max-[1280px]:gap-1.5 max-[1280px]:px-2 ${state}`;
}

type HeaderNavProps = {
  pathname: string | null;
  pendingCount: number | null;
  userName?: string;
  onLogout?: () => void;
};

function PendingBadge({ count }: { count: number | null }) {
  if (!count || count < 1) return null;
  return (
    <span className="rounded-md bg-apricot-100 px-1.5 py-0.5 text-xs font-semibold tabular-nums text-apricot-700">
      {count}<span className="sr-only"> lịch đang chờ</span>
    </span>
  );
}

export function HeaderNav({ pathname, pendingCount, userName, onLogout }: HeaderNavProps) {
  const moreActive = MORE_ITEMS.some((item) => isUnder(pathname, item.href));
  const profileActive = isUnder(pathname, ROUTES.profile);

  function renderLink(item: NavItem, inMenu: boolean) {
    const active = isUnder(pathname, item.href);
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={inMenu ? dropdownItemClass : navItemClass(active)}
      >
        <Icon name={item.icon} />
        {item.label}
        {item.showsPendingCount && <PendingBadge count={pendingCount} />}
      </Link>
    );
  }

  return (
    <>
      <nav aria-label="Menu quản lý" className="flex items-center">
        <div className="flex items-center max-[980px]:hidden">
          {MAIN_ITEMS.map((item) => renderLink(item, false))}
          <Dropdown
            align="right"
            buttonClassName={`${navItemClass(moreActive)} cursor-pointer`}
            label={
              <>
                Thêm
                <Icon name="chev-d" className="size-4" />
              </>
            }
          >
            {MORE_ITEMS.map((item) => renderLink(item, true))}
          </Dropdown>
        </div>
        <div className="min-[980px]:hidden">
          <Dropdown
            buttonClassName={`${navItemClass(!profileActive)} cursor-pointer`}
            label={
              <>
                <Icon name="menu" />
                Menu
                <PendingBadge count={pendingCount} />
                <Icon name="chev-d" className="size-4" />
              </>
            }
          >
            {[...MAIN_ITEMS, ...MORE_ITEMS].map((item) => renderLink(item, true))}
          </Dropdown>
        </div>
      </nav>
      <div className="ml-auto">
        <Dropdown
          align="right"
          buttonClassName="flex h-11 cursor-pointer items-center gap-2 rounded-[10px] py-1 pl-1 pr-2 text-sm font-medium hover:bg-mist max-[1080px]:gap-1"
          label={
            <>
              <span className="grid size-8 place-items-center rounded-full bg-apricot-100 text-apricot-700">
                <Icon name="user" />
              </span>
              <span className="flex flex-col text-left leading-[16px] max-[1080px]:sr-only">
                {userName ?? "Tài khoản"}
                <small className="text-xs text-muted">Quản lý</small>
              </span>
              <Icon name="chev-d" className="size-4 text-muted" />
            </>
          }
        >
          <Link href={ROUTES.profile} aria-current={profileActive ? "page" : undefined} className={dropdownItemClass}>
            <Icon name="user" />
            Hồ sơ cá nhân
          </Link>
          <div className="mx-1 my-1.5 h-px bg-line" />
          <button type="button" onClick={onLogout} disabled={!onLogout} className={`${dropdownItemClass} cursor-pointer`}>
            <Icon name="logout" />
            Đăng xuất
          </button>
        </Dropdown>
      </div>
    </>
  );
}

/**
 * Bản đọc trang hiện tại để tô mục đang chọn; đặt trong Suspense vì đang bật cacheComponents.
 * Số lịch chờ chỉ được hỏi sau khi `GET /me` thành công (đã có phiên Quản lý); lỗi hoặc chưa có số thì ẩn huy hiệu.
 */
export function ActiveHeaderNav() {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const { me, logout } = useSession();
  const onPendingPage = pathname === ROUTES.pending;
  // Khi đang ở MW-04, danh sách chờ đã gọi `GET /appointments?status=Pending` kèm `total`, không cần gọi thêm API đếm.
  const pendingCount = usePendingCount({ enabled: me !== undefined && !onPendingPage });
  const pendingList = usePendingAppointments({ enabled: false });

  // Lần làm mới thất bại thì TanStack Query vẫn giữ `data` cũ cùng trạng thái lỗi;
  // chủ ý ẩn huy hiệu vì số đó không còn kiểm chứng được.
  const badgeCount =
    onPendingPage && !pendingList.isPending
      ? pendingList.isError
        ? null
        : (pendingList.data?.total ?? null)
      : pendingCount.isError
        ? null
        : (pendingCount.data ?? null);

  // Khối Suspense này được hydrate muộn: lúc đó `GET /me` có thể đã trả về, còn HTML của server thì chưa có phiên.
  // Lượt hydrate phải vẽ giống server (chưa tên, chưa huy hiệu, nút đăng xuất khóa), nếu không React báo lỗi hydration.
  if (!hydrated) return <HeaderNav pathname={pathname} pendingCount={null} />;

  return <HeaderNav pathname={pathname} pendingCount={badgeCount} userName={me?.userName} onLogout={me ? logout : undefined} />;
}

const subscribeNothing = () => () => {};

/** `false` ở server và trong lượt hydrate, `true` từ lượt vẽ ngay sau đó ở trình duyệt. */
function useHydrated() {
  return useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  );
}
