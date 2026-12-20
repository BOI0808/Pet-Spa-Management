import Image from "next/image";
import { Icon } from "@/components/icons";
import { ButtonLink } from "@/components/ui/button";
import { getShortName } from "@/lib/format";
import { useMe } from "@/lib/queries/me";
import { ROUTES } from "@/lib/routes";
import { OngoingAppointmentCard } from "./ongoing-appointment-card";

export function HomeHero() {
  // SessionGate đã tải GET /me trước khi hiện màn.
  const { data: me } = useMe({ enabled: false });
  const fullName = me?.fullName;

  return (
    <>
      <section className="relative isolate overflow-hidden rounded-[20px] bg-[#f7ecdf] text-lagoon-800 max-[640px]:rounded-[14px]">
        <div className="absolute inset-0 -z-10 max-[760px]:relative max-[760px]:h-[clamp(170px,48vw,260px)]">
          <Image
            src="/meo-spa.webp"
            alt=""
            fill
            preload
            unoptimized
            className="object-cover object-[68%_center] max-[760px]:object-[95%_center]"
          />
          <div className="absolute inset-0 bg-linear-to-r from-[#f7ecdf]/95 via-[#f7ecdf]/75 via-40% to-transparent to-65% max-[760px]:bg-linear-to-t max-[760px]:from-[#f7ecdf] max-[760px]:via-transparent max-[760px]:via-20%" />
        </div>
        <div className="relative w-[56%] py-11 pl-12 max-[980px]:py-8 max-[980px]:pl-7 max-[760px]:w-full max-[760px]:px-5 max-[760px]:pt-1 max-[760px]:pb-6">
          <div className="break-words font-medium text-lagoon-700">Chào {fullName ? getShortName(fullName) : "bạn"}</div>
          <h1 className="mt-1 max-w-[560px] text-[36px] leading-[44px] tracking-[-0.03em] max-[980px]:text-[30px] max-[980px]:leading-[38px] max-[640px]:text-[26px] max-[640px]:leading-[34px]">
            Bé cần tắm, cắt tỉa hay ở lại vài đêm?
          </h1>
          <p className="mt-3 max-w-[460px] text-base leading-[26px] text-ink-2 max-[640px]:text-[15px] max-[640px]:leading-6">
            Chọn dịch vụ theo loài và kích cỡ của bé, xem giá ngay, chọn giờ còn trống. Cửa hàng xác nhận và xếp nhân viên
            cho bạn.
          </p>
          <div className="mt-6 flex flex-wrap gap-2 max-[420px]:[&>a]:w-full">
            <ButtonLink href={ROUTES.spaBooking} variant="primary" size="lg">
              <Icon name="droplet" />
              Đặt lịch spa
            </ButtonLink>
            <ButtonLink href={ROUTES.hotelBooking} variant="secondary" size="lg">
              <Icon name="bed" />
              Đặt lưu trú
            </ButtonLink>
          </div>
        </div>
      </section>
      <OngoingAppointmentCard />
    </>
  );
}
