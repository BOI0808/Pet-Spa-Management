import { Icon } from "@/components/icons";
import { ButtonLink } from "@/components/ui/button";
import { getShortName } from "@/lib/format";
import { useMe } from "@/lib/queries/me";
import { ROUTES } from "@/lib/routes";
import { OngoingAppointmentCard } from "./ongoing-appointment-card";

/** Vùng 1 (lời chào, nút đặt lịch) và vùng 2 (thẻ “Đang diễn ra”) – `.hero` của ui-demo: 2 cột, dưới 1180px còn 1 cột. */
export function HomeHero() {
  // SessionGate đã tải GET /me trước khi hiện màn.
  const { data: me } = useMe({ enabled: false });
  const fullName = me?.fullName;

  return (
    <section className="relative grid grid-cols-[minmax(0,1fr)_340px] items-center gap-7 overflow-hidden rounded-[20px] bg-lagoon-800 px-12 py-11 text-white max-[1180px]:grid-cols-1 max-[980px]:px-7 max-[980px]:py-8 max-[640px]:rounded-[14px] max-[640px]:px-5 max-[640px]:py-6">
      <div className="relative z-10">
        <div className="font-medium text-[#9DBDB7]">Chào {fullName ? getShortName(fullName) : "bạn"}</div>
        <h1 className="mt-1 max-w-[560px] text-[36px] leading-[44px] tracking-[-0.03em] max-[980px]:text-[30px] max-[980px]:leading-[38px] max-[640px]:text-[26px] max-[640px]:leading-[34px]">
          Bé cần tắm, cắt tỉa hay ở lại vài đêm?
        </h1>
        <p className="mt-3 max-w-[460px] text-base leading-[26px] text-[#BBD2CD] max-[640px]:text-[15px] max-[640px]:leading-6">
          Chọn dịch vụ theo loài và kích cỡ của bé, xem giá ngay, chọn giờ còn trống. Cửa hàng xác nhận và xếp nhân viên
          cho bạn.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <ButtonLink href={ROUTES.spaBooking} variant="hero" size="lg">
            <Icon name="droplet" />
            Đặt lịch spa
          </ButtonLink>
          <ButtonLink href={ROUTES.hotelBooking} variant="hero-ghost" size="lg">
            <Icon name="bed" />
            Đặt lưu trú
          </ButtonLink>
        </div>
      </div>
      <OngoingAppointmentCard />
    </section>
  );
}
