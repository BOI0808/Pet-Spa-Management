import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { CustomerDetailScreen } from "@/features/customers/screens/customer-detail-screen";

// MW-14 Chi tiết khách hàng. `CustomerDetailScreen` đọc `useParams` và `?from=` nên phải nằm trong Suspense (đang bật cacheComponents).
export default function CustomerDetailPage() {
  return (
    <Suspense fallback={<Skeleton className="h-8 w-64" />}>
      <CustomerDetailScreen />
    </Suspense>
  );
}
