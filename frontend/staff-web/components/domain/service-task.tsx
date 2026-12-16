import type { ReactNode } from "react";
import { Icon } from "@/components/icons";

type ServiceTaskProps = {
  name: string;
  /** Thời lượng, hoặc “Xong lúc HH:mm…” khi đã xong. */
  detail?: ReactNode;
  /** Giá hoặc nút bên phải. */
  aside?: ReactNode;
  done: boolean;
  /** Phần dưới dòng phụ: ô ghi chú khi đang làm, hộp ghi chú khi đã xong (SW-11 vùng 8). */
  children?: ReactNode;
  /** Viền Apricot để chỉ bước còn thiếu, ví dụ bước thu tiền khi tiếp nhận lưu trú trả 409 PAYMENT_NOT_DUE (SW-07). */
  highlighted?: boolean;
};

/** Một dòng dịch vụ có vòng tick (`.svc-task` của ui-demo); đã xong thì nền xanh nhạt, tick xanh. */
export function ServiceTask({ name, detail, aside, done, children, highlighted = false }: ServiceTaskProps) {
  return (
    <li
      className={`grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3.5 rounded-[14px] border p-4 ${
        done ? "border-[#cfe3d5] bg-[#f6faf7]" : highlighted ? "border-apricot bg-apricot-50" : "border-line bg-white"
      }`}
    >
      <span
        className={`grid size-7 place-items-center rounded-full border-[1.5px] text-white ${
          done ? "border-success bg-success" : "border-[#a3aeab] bg-white"
        }`}
      >
        {done && <Icon name="check" className="size-4" />}
        <span className="sr-only">{done ? "Đã xong" : "Chưa xong"}</span>
      </span>
      <div className="min-w-0">
        <div className="break-words font-semibold">{name}</div>
        {detail && <div className="break-words text-xs leading-[18px] text-muted">{detail}</div>}
        {children}
      </div>
      {aside}
    </li>
  );
}
