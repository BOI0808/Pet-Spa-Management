import Link from "next/link";
import { Suspense } from "react";
import { PawLogo } from "@/components/icons";
import { ROUTES } from "@/lib/routes";
import { ActiveHeaderNav, HeaderNav } from "./header-nav";
import { onDarkFocusClass } from "./header-styles";

/** Logo trên nền tối: ô trắng có dấu chân Lagoon đậm, không chấm trang trí (Design System v2) (`.sw-top .brand-mark`). */
function BrandMark() {
  return (
    <span className="grid size-8 shrink-0 place-items-center rounded-[9px] bg-white">
      <PawLogo className="size-[18px] fill-lagoon-700" />
    </span>
  );
}

// Thanh trên tối của web nhân viên (mục 6.1 – Điều hướng; `.sw-top` trong ui-demo).
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 bg-lagoon-700 text-white">
      <div className="mx-auto flex h-16 max-w-[1320px] items-center gap-5 px-6 max-[980px]:gap-3 max-[980px]:px-3">
        <Link
          href={ROUTES.appointments}
          className={`flex items-center gap-2.5 whitespace-nowrap text-base font-semibold tracking-[-0.01em] text-white hover:text-white max-[640px]:gap-0 ${onDarkFocusClass}`}
        >
          <BrandMark />
          <span className="max-[640px]:sr-only">
            Spa thú cưng
            <small className="block text-[11px] font-medium leading-[14px] text-[#A7C4BF] max-[980px]:hidden">
              Web nhân viên
            </small>
          </span>
        </Link>
        <Suspense fallback={<HeaderNav pathname={null} role={null} />}>
          <ActiveHeaderNav />
        </Suspense>
      </div>
    </header>
  );
}
