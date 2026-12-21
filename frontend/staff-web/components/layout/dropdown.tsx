"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

type DropdownProps = {
  /** Nội dung nút mở menu. */
  label: ReactNode;
  buttonClassName: string;
  /** Căn mép menu theo mép trái (mặc định) hoặc mép phải của nút. */
  align?: "left" | "right";
  children: ReactNode;
};

// Menu thả xuống của thanh trên (`.dd` trong ui-demo): đóng khi bấm ra ngoài, nhấn Esc hoặc chọn một mục.
export function Dropdown({ label, buttonClassName, align = "left", children }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className="relative"
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((value) => !value)}
        className={buttonClassName}
      >
        {label}
      </button>
      <div
        id={menuId}
        hidden={!open}
        onClick={(event) => {
          if ((event.target as HTMLElement).closest("a")) setOpen(false);
        }}
        className={`absolute top-[calc(100%+6px)] z-[70] max-h-[calc(100dvh-84px)] min-w-[220px] overflow-y-auto rounded-[10px] border border-line bg-white p-1.5 shadow-pop ${
          align === "right" ? "right-0" : "left-0"
        }`}
      >
        {children}
      </div>
    </div>
  );
}

/** Lớp chung cho từng mục trong menu (`.dd-menu a` của ui-demo). */
export const dropdownItemClass =
  "flex min-h-11 w-full items-center gap-2.5 rounded-lg px-2.5 py-[9px] text-left text-sm text-ink hover:bg-mist aria-[current=page]:bg-lagoon-50 aria-[current=page]:font-semibold aria-[current=page]:text-lagoon-700";
