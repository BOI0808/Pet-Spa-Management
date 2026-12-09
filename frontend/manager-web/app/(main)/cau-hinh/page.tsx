import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfigScreen } from "@/features/config/screens/config-screen";

export default function ConfigPage() {
  return (
    <Suspense fallback={<Skeleton className="h-28 w-full" />}>
      <ConfigScreen />
    </Suspense>
  );
}
