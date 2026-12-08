type AvatarTone = "apricot" | "teal" | "muted";

// `.avatar`, `.avatar.teal` của ui-demo; `muted` là màu xám của dòng nhân viên đã vô hiệu hóa (MW-08). Chỉ khai báo tông đang dùng.
const TONE_CLASS: Record<AvatarTone, string> = {
  apricot: "bg-apricot-100 text-apricot-700",
  teal: "bg-lagoon-50 text-lagoon-700",
  muted: "bg-[#E5ECEE] text-[#8FA2A7]",
};

// `.avatar` 32px và `.avatar.lg` 56px (đầu trang MW-14) của ui-demo.
const SIZE_CLASS = {
  md: "size-8 text-xs",
  lg: "size-14 text-lg",
} as const;

/** Vòng tròn chứa chữ cái đầu; chỉ trang trí, tên đã có chữ bên cạnh. */
export function Avatar({
  initials,
  tone = "apricot",
  size = "md",
}: {
  initials: string;
  tone?: AvatarTone;
  size?: keyof typeof SIZE_CLASS;
}) {
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-full font-bold ${SIZE_CLASS[size]} ${TONE_CLASS[tone]}`}
    >
      {initials}
    </span>
  );
}
