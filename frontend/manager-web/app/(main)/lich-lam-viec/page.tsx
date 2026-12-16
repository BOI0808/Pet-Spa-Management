import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { WorkShiftsScreen } from "@/features/work-shifts/screens/work-shifts-screen";

export default function WorkShiftsPage() {
  return (
    <Suspense fallback={<Skeleton className="h-28 w-full" />}>
      <WorkShiftsScreen />
    </Suspense>
  );
}
