import Link from "next/link";
import { Suspense } from "react";
import { PawLogo } from "@/components/icons";
import { ROUTES } from "@/lib/routes";
import { ActiveHeaderNav, HeaderNav } from "./header-nav";

/**
 * Logo “Spa thú cưng”: ô Lagoon có dấu chân, không chấm trang trí (Design System v2).
 * `inverted`: trên nền Lagoon (khối giới thiệu màn đăng nhập) ô trắng, dấu chân Lagoon.
 */
export function BrandMark({ inverted = false }: { inverted?: boolean }) {
  return (
    <span
      className={`grid size-8 shrink-0 place-items-center rounded-[9px] ${
        inverted ? "bg-white" : "bg-lagoon"
      }`}
    >
      <PawLogo className={`size-[18px] ${inverted ? "fill-lagoon" : "fill-white"}`} />
    </span>
  );
}

// Thanh trên sáng của web khách hàng (mục 6.1 – Điều hướng; `.cw-top` trong ui-demo).
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-8 px-8 max-[980px]:gap-3 max-[980px]:px-4 max-[860px]:gap-1.5 max-[375px]:px-2">
        <Link
          href={ROUTES.home}
          className="flex items-center gap-2.5 whitespace-nowrap text-base font-semibold tracking-[-0.01em] text-ink hover:text-ink max-[860px]:gap-0"
        >
          <BrandMark />
          <span className="font-display max-[860px]:sr-only">Spa thú cưng</span>
        </Link>
        <Suspense fallback={<HeaderNav pathname={null} />}>
          <ActiveHeaderNav />
        </Suspense>
      </div>
    </header>
  );
}
