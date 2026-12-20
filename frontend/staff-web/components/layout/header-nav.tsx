"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/icons";
import { useSession } from "@/lib/auth/use-session";
import { getInitials, getShortName } from "@/lib/format";
import { useUnreadNotificationCount } from "@/lib/queries/notifications";
import { ROUTE_ROLES } from "@/lib/route-access";
import { ROUTES } from "@/lib/routes";
import { STAFF_ROLE_LABELS, type StaffRole } from "@/lib/staff-role";
import { Dropdown, dropdownItemClass } from "./dropdown";

type NavItem = {
  href: string;
  label: string;
  icon: IconName;
  /** Vai trò được thấy mục này trên menu; lấy từ `ROUTE_ROLES` (Authorization mục 9; `data-role` trong ui-demo). */
  roles: StaffRole[];
};

// Thứ tự và biểu tượng theo `.sw-nav` của ui-demo.
const NAV_ITEMS: NavItem[] = [
  { href: ROUTES.appointments, label: "Lịch hẹn", icon: "calendar", roles: ROUTE_ROLES.appointments },
  { href: ROUTES.checkIn, label: "Tiếp nhận", icon: "clipboard", roles: ROUTE_ROLES.checkIn },
  { href: ROUTES.checkOut, label: "Trả thú cưng", icon: "bed", roles: ROUTE_ROLES.checkOut },
  { href: ROUTES.customers, label: "Khách hàng", icon: "users", roles: ROUTE_ROLES.customers },
  { href: ROUTES.bookForCustomer, label: "Đặt lịch thay", icon: "calendar-plus", roles: ROUTE_ROLES.bookForCustomer },
  { href: ROUTES.cages, label: "Chuồng", icon: "kennel", roles: ROUTE_ROLES.cages },
  { href: ROUTES.payments, label: "Thanh toán", icon: "wallet", roles: ROUTE_ROLES.payments },
  { href: ROUTES.workHistory, label: "Lịch sử công việc", icon: "history", roles: ROUTE_ROLES.workHistory },
  // Cả hai vai trò được vào SW-14, nhưng chỉ nhân viên spa có mục này trên menu; lễ tân mở từ menu tài khoản (ui-demo).
  { href: ROUTES.services, label: "Dịch vụ", icon: "scissors", roles: ["SpaStaff"] },
];

/** Chưa biết vai trò (`role = null`, đang tải phiên) thì không mục nào hiện: không để lộ mục của vai trò kia rồi mới ẩn. */
function canSee(roles: StaffRole[], role: StaffRole | null) {
  return role !== null && roles.includes(role);
}

function isUnder(pathname: string | null, base: string) {
  if (!pathname) return false;
  return pathname === base || pathname.startsWith(`${base}/`);
}

function navItemClass(active: boolean) {
  const state = active
    ? "border-lagoon font-semibold text-ink"
    : "border-transparent font-medium text-ink-2 hover:text-lagoon";
  return `inline-flex h-16 items-center gap-1.5 whitespace-nowrap border-b-2 px-2 pt-0.5 text-sm focus-visible:-outline-offset-2 ${state}`;
}

type HeaderNavProps = {
  /** `null` khi chưa biết trang hiện tại. */
  pathname: string | null;
  /** `null` khi chưa có kết quả GET /me. */
  role: StaffRole | null;
  /** Tên hiển thị trong ô tài khoản; `null` khi chưa tải xong phiên. */
  userName?: string | null;
  /** Chữ cái đầu trên avatar; `null` thì hiện biểu tượng người. */
  initials?: string | null;
  onLogout?: () => void;
  isLoggingOut?: boolean;
  /** Số thông báo chưa đọc trên chuông (chỉ nhân viên spa); 0 thì ẩn chấm đỏ. */
  unread?: number;
};

// Khung xương của menu trong lúc chờ biết vai trò; giữ chỗ để thanh trên không nhảy.
function NavSkeleton() {
  return (
    <div aria-busy="true" aria-label="Đang tải menu" className="flex min-w-0 items-center gap-2 overflow-hidden">
      {[0, 1, 2].map((index) => (
        <span key={index} className="h-8 w-24 animate-pulse rounded-lg bg-mist max-[640px]:w-10" />
      ))}
    </div>
  );
}

/** Menu chính và góc phải của thanh trên. */
export function HeaderNav({
  pathname,
  role,
  userName = null,
  initials = null,
  onLogout,
  isLoggingOut = false,
  unread = 0,
}: HeaderNavProps) {
  const notificationsActive = isUnder(pathname, ROUTES.notifications);

  const visibleItems = NAV_ITEMS.filter((item) => canSee(item.roles, role));
  const desktopClass = role === "SpaStaff" ? "max-[760px]:hidden" : "max-[980px]:hidden";
  const mobileClass = role === "SpaStaff" ? "min-[760px]:hidden" : "min-[980px]:hidden";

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
      </Link>
    );
  }

  return (
    <>
      {role === null ? (
        <NavSkeleton />
      ) : (
        <nav aria-label="Menu nhân viên">
          <div className={`flex items-center ${desktopClass}`}>
            {visibleItems.map((item) => renderLink(item, false))}
          </div>
          <div className={mobileClass}>
            <Dropdown
              buttonClassName={`${navItemClass(visibleItems.some((item) => isUnder(pathname, item.href)))} cursor-pointer`}
              label={
                <>
                  <Icon name="menu" />
                  Menu
                  <Icon name="chev-d" className="size-4" />
                </>
              }
            >
              {visibleItems.map((item) => renderLink(item, true))}
            </Dropdown>
          </div>
        </nav>
      )}

      <div className="ml-auto flex shrink-0 items-center gap-2">
        {/* Chỉ nhân viên spa có thông báo (SA 6.2). Chấm đỏ số chưa đọc như chuông của Web Khách hàng (UI-Screens 2.1, vùng C). */}
        {canSee(["SpaStaff"], role) && (
          <Link
            href={ROUTES.notifications}
            aria-label={unread > 0 ? `Thông báo, ${unread} chưa đọc` : "Thông báo"}
            title="Thông báo"
            aria-current={notificationsActive ? "page" : undefined}
            className={`relative grid size-11 place-items-center rounded-[10px] ${
              notificationsActive ? "bg-lagoon-50 text-lagoon-700" : "text-ink hover:bg-mist"
            }`}
          >
            <Icon name="bell" className="size-[22px]" />
            {/* Viền cùng màu thanh trên để chấm đỏ tách khỏi chuông. */}
            {unread > 0 && (
              <span
                aria-hidden="true"
                className="absolute right-[3px] top-1 h-[18px] min-w-[18px] rounded-full border-2 border-white bg-danger px-[5px] text-center text-[11px] font-bold leading-[14px] text-white tabular-nums"
              >
                {unread > 99 ? "99+" : unread}
              </span>
            )}
          </Link>
        )}
        {/* Tên và vai trò người dùng (`.user-chip` và `.uc-text` trong ui-demo); màn hẹp chỉ còn biểu tượng. */}
        <Dropdown
          align="right"
          buttonClassName="flex h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-[10px] pl-1 pr-2 text-sm font-medium text-ink hover:bg-mist max-[1120px]:gap-1 max-[1120px]:pr-1.5"
          label={
            <>
              {/* `.avatar` trong ui-demo: chữ cái đầu 12px đậm trên nền Apricot nhạt. */}
              <span
                aria-hidden="true"
                className="grid size-8 shrink-0 place-items-center rounded-full bg-apricot-100 text-xs font-bold text-apricot-700"
              >
                {initials ?? <Icon name="user" />}
              </span>
              <span className="flex flex-col items-start text-left leading-[16px] max-[1120px]:sr-only">
                <span className="max-w-28 truncate">{userName ? getShortName(userName) : "Tài khoản"}</span>
                {role && <small className="text-xs text-muted">{STAFF_ROLE_LABELS[role]}</small>}
              </span>
              <Icon name="chev-d" className="size-4 text-muted" />
            </>
          }
        >
          <div className="max-w-60 px-2.5 py-2">
            <div className="break-words font-semibold">{userName ?? "Tài khoản"}</div>
            {role && <div className="text-xs text-muted">{STAFF_ROLE_LABELS[role]}</div>}
          </div>
          <Link
            href={ROUTES.profile}
            aria-current={pathname === ROUTES.profile ? "page" : undefined}
            className={dropdownItemClass}
          >
            <Icon name="user" />
            Hồ sơ cá nhân
          </Link>
          {/* Lễ tân mở danh mục dịch vụ từ đây; nhân viên spa có mục "Dịch vụ" trên menu. */}
          {canSee(["Receptionist"], role) && (
            <Link href={ROUTES.services} className={dropdownItemClass}>
              <Icon name="scissors" />
              Danh mục dịch vụ
            </Link>
          )}
          <div className="mx-1 my-1.5 h-px bg-line" />
          {/* Thu hồi refresh token ở backend rồi về SW-01 (POST /api/session/logout). */}
          <button
            type="button"
            onClick={onLogout}
            disabled={!onLogout || isLoggingOut}
            className={`${dropdownItemClass} cursor-pointer disabled:cursor-not-allowed disabled:opacity-60`}
          >
            <Icon name="logout" />
            {isLoggingOut ? "Đang đăng xuất…" : "Đăng xuất"}
          </button>
        </Dropdown>
      </div>
    </>
  );
}

/**
 * Bản đọc trang hiện tại để tô mục đang chọn, và đọc phiên đăng nhập để biết vai trò, tên, đăng xuất.
 * Đặt trong Suspense vì đang bật cacheComponents.
 */
export function ActiveHeaderNav() {
  const { me, logout, isLoggingOut } = useSession();
  // Thanh trên nằm ngoài SessionGate: chỉ gọi khi đã biết là nhân viên spa (lễ tân không có thông báo, API trả 403).
  const { data: unread = 0 } = useUnreadNotificationCount({ enabled: me?.staffRole === "SpaStaff" });
  return (
    <HeaderNav
      pathname={usePathname()}
      role={me?.staffRole ?? null}
      userName={me ? (me.fullName ?? me.userName) : null}
      // Tên không có chữ nào (vd. chỉ có số) thì getInitials trả chuỗi rỗng: hiện biểu tượng người.
      initials={me?.fullName ? getInitials(me.fullName) || null : null}
      onLogout={logout}
      isLoggingOut={isLoggingOut}
      unread={unread}
    />
  );
}
