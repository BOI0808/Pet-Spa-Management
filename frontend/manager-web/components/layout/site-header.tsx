import Link from "next/link";
import { Suspense } from "react";
import { PawLogo } from "@/components/icons";
import { ROUTES } from "@/lib/routes";
import { ActiveHeaderNav, HeaderNav } from "./header-nav";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center gap-6 px-8 max-[1200px]:gap-3 max-[980px]:px-4 max-[480px]:gap-1">
        <Link
          href={ROUTES.dashboard}
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-base font-semibold tracking-[-0.01em] text-ink"
        >
          <span className="grid size-8 place-items-center rounded-[9px] bg-lagoon">
            <PawLogo className="size-[18px] fill-white" />
          </span>
          <span className="font-display max-[1160px]:sr-only">Spa thú cưng</span>
        </Link>
        <Suspense fallback={<HeaderNav pathname={null} pendingCount={null} />}>
          <ActiveHeaderNav />
        </Suspense>
      </div>
    </header>
  );
}
