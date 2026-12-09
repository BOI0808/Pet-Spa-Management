import type { ReactNode } from "react";

type KvRowProps = {
  label: string;
  className?: string;
  children: ReactNode;
};

/** Một dòng nhãn – giá trị (`.kv` của ui-demo): nhãn chữ Muted bên trái, giá trị đậm vừa canh phải. */
export function KvRow({ label, className = "", children }: KvRowProps) {
  return (
    <div className="flex justify-between gap-4 py-[7px]">
      <dt className="text-muted">{label}</dt>
      <dd className={`min-w-0 break-words text-right font-medium ${className}`}>{children}</dd>
    </div>
  );
}
