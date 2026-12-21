// Tài khoản nhận chuyển khoản tại quầy (SW-09, G-16).
export const STORE_BANK = {
  bankName: "Vietcombank",
  /** Mã BIN ngân hàng theo chuẩn VietQR (Vietcombank = 970436). */
  bankBin: "970436",
  accountNumber: "1049473590",
  accountHolder: "TRINH QUANG GIANG",
} as const;

/**
 * Ảnh mã VietQR của tài khoản cửa hàng kèm số tiền và nội dung (img.vietqr.io, Vinh chốt ở thẻ 128). Web không có thư viện
 * tạo QR (C-04) nên dùng ảnh do dịch vụ này dựng. Gửi ra ngoài chỉ gồm số tài khoản cửa hàng, số tiền và nội dung “LH<mã>”,
 * không có thông tin khách. Mẫu `qr_only`: chỉ mã QR, ngân hàng và số tài khoản đã hiện bằng chữ bên cạnh.
 */
export function vietQrImageUrl(amount: number, content: string) {
  const params = new URLSearchParams({ amount: String(amount), addInfo: content });
  return `https://img.vietqr.io/image/${STORE_BANK.bankBin}-${STORE_BANK.accountNumber}-qr_only.png?${params.toString()}`;
}
