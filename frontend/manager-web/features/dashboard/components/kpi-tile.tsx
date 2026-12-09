import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons";

type KpiTileProps = {
  icon: IconName;
  label: string;
  value: ReactNode;
  note: ReactNode;
  /** Thẻ nhấn mạnh (nền Apricot) cho việc cần Quản lý xử lý. */
  accent?: boolean;
  /** Bấm thẻ để mở màn chi tiết của số liệu. */
  href: string;
};

/** Thẻ số liệu của MW-02 vùng 2 (`.kpi`, `.kpi.accent` của ui-demo). */
export function KpiTile({ icon, label, value, note, accent = false, href }: KpiTileProps) {
  return (
    <Link
      href={href}
      className={`flex flex-col gap-1.5 rounded-[14px] border px-5 py-[18px] ${
        accent ? "border-[#EBCF97] bg-white shadow-[inset_0_3px_0_var(--color-apricot)]" : "border-line bg-white hover:border-line-strong"
      }`}
    >
      <span className="flex items-center gap-2 text-[13px] text-muted">
        <Icon name={icon} className={`size-[18px] ${accent ? "text-warning" : "text-muted"}`} />
        {label}
      </span>
      <span className="text-[32px] font-semibold leading-[38px] tracking-[-0.025em] tabular-nums">{value}</span>
      <span className="text-xs leading-4 text-muted">{note}</span>
    </Link>
  );
}
