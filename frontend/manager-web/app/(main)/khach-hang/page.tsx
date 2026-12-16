import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { CustomersScreen } from "@/features/customers/screens/customers-screen";

// MW-09 Khách hàng. `CustomersScreen` đọc `useSearchParams` (?q, ?status, ?bookingLocked, ?sort, ?page) nên phải nằm trong Suspense (đang bật cacheComponents).
export default function CustomersPage() {
  return (
    <Suspense fallback={<Skeleton className="h-8 w-64" />}>
      <CustomersScreen />
    </Suspense>
  );
}
