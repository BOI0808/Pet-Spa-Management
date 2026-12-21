import type { ReactNode } from "react";
import { PetAvatar } from "@/components/domain/pet-avatar";
import type { Species } from "@/lib/api/types";
import { BrandMark } from "./site-header";

type AuthLayoutProps = {
  /** Câu lớn của khối giới thiệu. */
  title: string;
  description: string;
  /** Hình thú cưng dưới khối giới thiệu, theo thứ tự hiển thị. */
  species: Species[];
  children: ReactNode;
};

/**
 * Màn đăng nhập, đăng ký không có khung (UI-Screens 2.1; `.auth` của ui-demo):
 * khối giới thiệu nền Lagoon bên trái + form trắng rộng tối đa 400px; dưới 980px chỉ còn form.
 */
export function AuthLayout({ title, description, species, children }: AuthLayoutProps) {
  return (
    <div className="grid min-h-screen grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] max-[980px]:grid-cols-1">
      <div className="relative flex flex-col overflow-hidden bg-lagoon-800 px-14 py-12 text-white max-[980px]:hidden">
        <div className="relative flex items-center gap-2.5 whitespace-nowrap text-base font-semibold tracking-[-0.01em]">
          <BrandMark inverted />
          <span className="font-display">
            Spa thú cưng
            <small className="block font-sans text-[11px] font-medium leading-[14px] text-[#9DBDB7]">
              Chăm sóc và lưu trú cho chó, mèo, thỏ, chuột lang
            </small>
          </span>
        </div>
        <h2 className="relative mt-auto max-w-[480px] text-[38px] font-semibold leading-[46px] tracking-[-0.028em]">{title}</h2>
        <p className="relative mt-4 max-w-[420px] text-base leading-[26px] text-[#BBD2CD]">{description}</p>
        <div className="relative mt-10 flex gap-3">
          {species.map((item) => (
            <PetAvatar key={item} species={item} size="lg" />
          ))}
        </div>
      </div>
      <main className="flex items-center justify-center bg-white px-8 py-12 max-[640px]:px-4">
        <div className="w-full max-w-[400px] [&_h1]:text-[30px] [&_h1]:leading-[38px]">{children}</div>
      </main>
    </div>
  );
}
