import Link from "next/link";
import { Suspense } from "react";
import { PawLogo } from "@/components/icons";
import { ROUTES } from "@/lib/routes";
import { ActiveSidebarNav, SidebarNav } from "./sidebar-nav";
import { onDarkFocusClass } from "./sidebar-styles";

/** Logo trên nền tối: ô trắng có dấu chân Lagoon 800, không chấm trang trí (Design System v2) (`.mw-side .brand-mark`). */
function BrandMark() {
  return (
    <span className="grid size-8 shrink-0 place-items-center rounded-[9px] bg-white">
      <PawLogo className="size-[18px] fill-lagoon-800" />
    </span>
  );
}

// Thanh bên tối 248px của web quản lý (`.mw-side` trong ui-demo; UI-Screens 2.1, vùng A – D).
// Dưới 980px thành thanh ngang cuộn được và ẩn khối tài khoản, như ui-demo.
export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 flex w-62 flex-col bg-lagoon-800 text-[#C8D9D5] max-[980px]:static max-[980px]:w-auto max-[980px]:flex-row max-[980px]:overflow-x-auto">
      <Link
        href={ROUTES.dashboard}
        className={`flex shrink-0 items-center gap-2.5 whitespace-nowrap px-5 pb-4 pt-5 text-base font-semibold tracking-[-0.01em] text-white ${onDarkFocusClass}`}
      >
        <BrandMark />
        <span>
          Spa thú cưng
          <small className="block text-[11px] font-medium leading-[14px] text-[#8FB0AA]">Web quản lý</small>
        </span>
      </Link>
      {/* Số lịch Pending ở huy hiệu (UI-Screens 2.1 vùng C) do ActiveSidebarNav tự lấy từ API. */}
      <Suspense fallback={<SidebarNav pathname={null} pendingCount={null} />}>
        <ActiveSidebarNav />
      </Suspense>
    </aside>
  );
}
