import { PetAvatar } from "@/components/domain/pet-avatar";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Tag } from "@/components/ui/tag";
import type { CustomerPet } from "@/lib/api/types";
import { formatPetSummary } from "./detail-format";

/**
 * MW-14 vùng 7: hồ sơ thú cưng của khách, hai cột (`.choice` của ui-demo, không bấm được). API trả cả hồ sơ đã gỡ (BR-25):
 * hiện mờ kèm tag “Đã gỡ”, đếm riêng ở đầu thẻ.
 */
export function CustomerPetsCard({ pets }: { pets: CustomerPet[] }) {
  const activeCount = pets.filter((pet) => pet.isActive).length;
  const removedCount = pets.length - activeCount;

  return (
    <Card>
      <CardHeader title="Thú cưng">
        <span className="text-[13px] text-muted">
          {activeCount} hồ sơ{removedCount > 0 && `, ${removedCount} đã gỡ`}
        </span>
      </CardHeader>
      <CardBody>
        {pets.length === 0 ? (
          <p className="text-muted">Khách chưa có thú cưng nào.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-4 max-[640px]:grid-cols-1">
            {pets.map((pet) => (
              <li
                key={pet.petId}
                className={`flex items-center gap-3 rounded-[10px] border border-line bg-white px-3.5 py-3 ${
                  pet.isActive ? "" : "bg-mist opacity-60"
                }`}
              >
                <PetAvatar species={pet.species} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="break-words font-semibold">{pet.name}</span>
                    {!pet.isActive && <Tag>Đã gỡ</Tag>}
                  </div>
                  <div className="break-words text-[13px] text-muted">{formatPetSummary(pet)}</div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardBody>
    </Card>
  );
}
