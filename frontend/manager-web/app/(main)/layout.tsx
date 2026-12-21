import type { ReactNode } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { SessionGate } from "@/lib/auth/session-gate";

// SessionGate chặn nội dung cho đến khi có phiên đúng vai trò Quản lý (BR-05).
export default function MainLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-[1280px] px-8 pb-[72px] pt-7 max-[980px]:px-4 max-[980px]:pb-14 max-[980px]:pt-5">
        <SessionGate>{children}</SessionGate>
      </main>
    </>
  );
}
