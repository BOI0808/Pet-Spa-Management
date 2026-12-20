import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Providers } from "./providers";
import "./globals.css";

// Dùng Inter hỗ trợ tiếng Việt khi thiết bị không có SF Pro.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "vietnamese"],
  axes: ["opsz"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Spa thú cưng – Web nhân viên",
  description: "Lễ tân và nhân viên spa: lịch hẹn, tiếp nhận, thực hiện dịch vụ, thanh toán tại quầy",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className={`${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
