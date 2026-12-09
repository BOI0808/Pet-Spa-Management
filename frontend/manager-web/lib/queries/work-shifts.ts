import { useQuery } from "@tanstack/react-query";
import { listWorkShifts } from "@/lib/api/endpoints/work-shifts";
import { addStoreDays, toStoreIso } from "@/lib/time";

// Backend giới hạn `pageSize` tối đa 100; một ngày không có nhiều hơn 100 ca của nhân viên spa.
const SHIFT_PAGE_SIZE = 100;

export const workShiftKeys = {
  all: ["work-shifts"] as const,
  day: (date: string) => [...workShiftKeys.all, "day", date] as const,
  week: (date: string) => [...workShiftKeys.all, "week", date] as const,
};

export type WorkShiftQueryOptions = {
  refetchInterval?: number | false;
  refetchIntervalInBackground?: boolean;
};

/** Các ca làm giao với một ngày theo múi giờ cửa hàng (`date` dạng “YYYY-MM-DD”), cho biểu đồ tiến độ MW-02. */
export function useWorkShiftsOfDay(date: string, options?: WorkShiftQueryOptions) {
  return useQuery({
    queryKey: workShiftKeys.day(date),
    queryFn: () =>
      listWorkShifts({ from: toStoreIso(date, "00:00"), to: toStoreIso(addStoreDays(date, 1), "00:00"), page: 1, pageSize: SHIFT_PAGE_SIZE }),
    refetchInterval: options?.refetchInterval,
    refetchIntervalInBackground: options?.refetchIntervalInBackground,
  });
}

export function useWorkShiftsOfWeek(week: string) {
  return useQuery({
    queryKey: workShiftKeys.week(week),
    queryFn: async () => {
      const range = { from: toStoreIso(week, "00:00"), to: toStoreIso(addStoreDays(week, 7), "00:00"), pageSize: SHIFT_PAGE_SIZE };
      const first = await listWorkShifts({ ...range, page: 1 });
      const pageCount = Math.ceil(first.total / first.pageSize);
      const items = [...first.items];
      for (let page = 2; page <= pageCount; page += 1) {
        const next = await listWorkShifts({ ...range, page });
        items.push(...next.items);
      }
      return items;
    },
  });
}
