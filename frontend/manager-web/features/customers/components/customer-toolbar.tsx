"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { Icon } from "@/components/icons";
import { Select } from "@/components/ui/field";
import { SORT_OPTIONS, type CustomerSortFilter } from "../filters";

/** Gõ xong 300ms mới tìm (Quan-ly-khach-hang/03 MW-09 vùng 2). */
const SEARCH_DEBOUNCE_MS = 300;

type CustomerToolbarProps = {
  /** Chuỗi tìm đang có trên URL (đã cắt khoảng trắng). */
  q: string;
  sort: CustomerSortFilter;
  /** Tổng số khách khớp bộ lọc; chưa có thì ẩn. */
  total?: number;
  onSearch: (q: string) => void;
  onSortChange: (sort: CustomerSortFilter) => void;
};

/** Vùng 2 của MW-09 (`.filters` của ui-demo): ô tìm 320px có biểu tượng kính lúp và nút xóa, ô sắp xếp, tổng số khách bên phải. */
export function CustomerToolbar({ q, sort, total, onSearch, onSortChange }: CustomerToolbarProps) {
  const [draft, setDraft] = useState(q);
  const [syncedQ, setSyncedQ] = useState(q);

  // URL đổi từ nơi khác (nút “Xóa bộ lọc”, quay lại trang trước) thì cập nhật ô tìm. Không ghi đè khi URL chỉ là bản đã cắt khoảng
  // trắng của chính chữ đang gõ, để khoảng trắng cuối không mất giữa lúc gõ.
  if (q !== syncedQ) {
    setSyncedQ(q);
    if (draft.trim() !== q) setDraft(q);
  }

  const search = useEffectEvent((value: string) => onSearch(value));

  useEffect(() => {
    const value = draft.trim();
    if (value === q) return;
    const timer = setTimeout(() => search(value), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [draft, q]);

  function clearSearch() {
    setDraft("");
    onSearch("");
  }

  return (
    <div className="flex flex-wrap items-center gap-2.5 border-b border-line-soft px-4 py-3.5">
      <div className="relative w-[320px] max-[640px]:w-full">
        <Icon name="search" className="pointer-events-none absolute left-3 top-[10px] size-[18px] text-muted" />
        <input
          type="search"
          aria-label="Tìm khách hàng"
          placeholder="Tìm tên, số điện thoại, email"
          value={draft}
          maxLength={100}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") onSearch(draft.trim());
          }}
          className="h-[38px] w-full rounded-[10px] border border-line bg-white pl-[38px] pr-9 text-sm text-ink transition-[border-color,box-shadow] [&::-webkit-search-cancel-button]:hidden hover:border-[#B7CDD1] focus:border-lagoon focus:shadow-[0_0_0_3px_rgba(11,110,120,0.18)] focus-visible:outline-none"
        />
        {draft && (
          <button
            type="button"
            aria-label="Xóa nội dung tìm"
            onClick={clearSearch}
            className="absolute right-1.5 top-1/2 grid size-7 -translate-y-1/2 cursor-pointer place-items-center rounded-lg text-muted hover:bg-line-soft hover:text-ink focus-visible:outline-[3px] focus-visible:outline-lagoon/40"
          >
            <Icon name="x" className="size-4" />
          </button>
        )}
      </div>
      <div className="w-[190px] max-[640px]:w-full">
        <Select
          compact
          aria-label="Sắp xếp"
          value={sort}
          onChange={(event) => onSortChange(event.target.value as CustomerSortFilter)}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </div>
      {total !== undefined && <span className="ml-auto text-[13px] text-muted max-[640px]:ml-0">{total} khách hàng</span>}
    </div>
  );
}
