"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, useRef, useState, useSyncExternalStore } from "react";
import { Icon, type IconName } from "@/components/icons";
import { useSession } from "@/lib/auth/use-session";
import { usePendingAppointments, usePendingCount } from "@/lib/queries/appointments";
import { ROUTES } from "@/lib/routes";
import { onDarkFocusClass } from "./sidebar-styles";

type NavItem = {
  href: string;
  label: string;
  icon: IconName;
  /** Mục hiện số lịch chờ xác nhận (UI-Screens 2.1 vùng C). */
  showsPendingCount?: boolean;
};

// Thứ tự, nhãn và biểu tượng theo `.side-nav` của ui-demo (User-Flows 3.3).
const NAV_ITEMS: NavItem[] = [
  { href: ROUTES.dashboard, label: "Tổng quan", icon: "dashboard" },
  { href: ROUTES.appointments, label: "Lịch hẹn", icon: "list" },
  { href: ROUTES.pending, label: "Chờ xác nhận", icon: "clipboard", showsPendingCount: true },
  { href: ROUTES.services, label: "Dịch vụ", icon: "scissors" },
  { href: ROUTES.cages, label: "Chuồng & giá", icon: "grid" },
  { href: ROUTES.staff, label: "Nhân viên", icon: "users" },
  { href: ROUTES.workShifts, label: "Lịch làm việc", icon: "calendar" },
  { href: ROUTES.customers, label: "Khách hàng", icon: "user" },
  { href: ROUTES.payments, label: "Thanh toán", icon: "wallet" },
  { href: ROUTES.config, label: "Cấu hình", icon: "sliders" },
];

function isUnder(pathname: string | null, base: string) {
  if (!pathname) return false;
  // "/" là MW-02 Tổng quan, không phải tiền tố của mọi màn.
  if (base === ROUTES.dashboard) return pathname === base;
  return pathname === base || pathname.startsWith(`${base}/`);
}

const navItemClass = `flex h-10 shrink-0 items-center gap-3 whitespace-nowrap rounded-lg px-3 ${onDarkFocusClass}`;
// Mục đang chọn: nền trắng 12% + vạch Apricot bên trái (Design System v2); màn hẹp bỏ vạch.
const navItemActiveClass =
  "relative bg-white/12 font-semibold text-white before:absolute before:-left-3 before:top-2.5 before:bottom-2.5 before:w-[3px] before:rounded-r-[3px] before:bg-apricot before:content-[''] max-[980px]:before:hidden";
const navItemIdleClass = "font-medium text-[#CFE0DC] hover:bg-white/[.06] hover:text-white";
const userLinkClass = `flex items-center gap-2.5 rounded-[10px] p-1.5 ${onDarkFocusClass}`;
const userLinkActiveClass = "bg-white/[.08] text-white";
const userLinkIdleClass = "text-[#CFE0DC] hover:bg-white/[.08] hover:text-white";

type SidebarNavProps = {
  /** `null` khi chưa biết trang hiện tại. */
  pathname: string | null;
  /** Số lịch `Pending`; `null` hoặc 0 thì ẩn huy hiệu. */
  pendingCount: number | null;
  userName?: string;
  onLogout?: () => void;
};

/** Menu quản lý (vùng B, C) và khối tài khoản cuối thanh bên (vùng D). */
export function SidebarNav({ pathname, pendingCount, userName, onLogout }: SidebarNavProps) {
  const profileActive = isUnder(pathname, ROUTES.profile);
  const currentLabel = profileActive ? "Hồ sơ cá nhân" : NAV_ITEMS.find((item) => isUnder(pathname, item.href))?.label;
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const menuButton = useRef<HTMLButtonElement>(null);

  function closeMenu() {
    if (!menuOpen) return;
    setMenuOpen(false);
    menuButton.current?.focus();
  }

  return (
    <div
      className="flex min-h-0 flex-1 flex-col"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !menuOpen) return;
        event.preventDefault();
        event.stopPropagation();
        closeMenu();
      }}
    >
      <button
        ref={menuButton}
        type="button"
        aria-expanded={menuOpen}
        aria-controls={menuId}
        onClick={() => setMenuOpen((open) => !open)}
        className={`mx-3 mb-3 hidden min-h-11 items-center gap-2.5 rounded-[10px] border border-white/25 px-3 text-left font-semibold text-white max-[980px]:flex ${onDarkFocusClass}`}
      >
        <Icon name="list" />
        <span className="min-w-0 flex-1">{currentLabel ? `Menu · ${currentLabel}` : "Menu quản lý"}</span>
        <Icon name="chev-d" className={`size-[18px] ${menuOpen ? "rotate-180" : ""}`} />
      </button>
      <div
        id={menuId}
        className={`flex min-h-0 flex-1 flex-col ${menuOpen ? "" : "max-[980px]:hidden"}`}
      >
        <nav
          aria-label="Menu quản lý"
          className="relative flex min-w-0 flex-1 flex-col gap-0.5 overflow-y-auto px-3 pb-3 pt-1 max-[980px]:grid max-[980px]:grid-cols-2 max-[520px]:grid-cols-1"
        >
          {NAV_ITEMS.map((item) => {
            const active = isUnder(pathname, item.href);
            const count = item.showsPendingCount && pendingCount ? pendingCount : 0;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={closeMenu}
                className={`${navItemClass} ${active ? navItemActiveClass : navItemIdleClass}`}
              >
                <Icon name={item.icon} />
                {item.label}
                {count > 0 && (
                  <>
                    <span
                      aria-hidden="true"
                      className="ml-auto grid h-5 min-w-[22px] place-items-center rounded-md bg-apricot px-1.5 text-xs font-bold tabular-nums text-ink"
                    >
                      {count}
                    </span>
                    <span className="sr-only">, {count} lịch đang chờ</span>
                  </>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 border-t border-white/10 p-3">
          {/* Tên hiển thị là `userName` của GET /me (UI-Screens 2.1 vùng D, G-11). */}
          <Link
            href={ROUTES.profile}
            aria-current={profileActive ? "page" : undefined}
            onClick={closeMenu}
            className={`${userLinkClass} min-w-0 flex-1 ${profileActive ? userLinkActiveClass : userLinkIdleClass}`}
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-lagoon-800">
              <Icon name="user" />
            </span>
            <span className="leading-[18px]">
              <span className="block break-all font-bold">{userName ?? "Tài khoản"}</span>
              <span className="block text-xs text-[#8FB0AA]">Quản lý</span>
            </span>
          </Link>
          <button
            type="button"
            aria-label="Đăng xuất"
            title="Đăng xuất"
            onClick={onLogout}
            disabled={!onLogout}
            className={`${userLinkClass} ${userLinkIdleClass} flex-none`}
          >
            <Icon name="logout" />
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Bản đọc trang hiện tại để tô mục đang chọn; đặt trong Suspense vì đang bật cacheComponents.
 * Số lịch chờ chỉ được hỏi sau khi `GET /me` thành công (đã có phiên Quản lý); lỗi hoặc chưa có số thì ẩn huy hiệu.
 */
export function ActiveSidebarNav() {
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
  if (!hydrated) return <SidebarNav pathname={pathname} pendingCount={null} />;

  return <SidebarNav pathname={pathname} pendingCount={badgeCount} userName={me?.userName} onLogout={me ? logout : undefined} />;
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
