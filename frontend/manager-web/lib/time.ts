// Ngày giờ theo múi giờ cửa hàng (Frontend-Architecture 8). Ngày dạng “YYYY-MM-DD”, giờ dạng “HH:mm”.

export const STORE_TIME_ZONE = "Asia/Ho_Chi_Minh";

// en-CA in ngày đúng dạng YYYY-MM-DD.
const STORE_DATE_FORMAT = new Intl.DateTimeFormat("en-CA", { timeZone: STORE_TIME_ZONE });
// en-GB + h23 in giờ 24 giờ dạng HH:mm, nửa đêm là “00:00”.
const STORE_TIME_FORMAT = new Intl.DateTimeFormat("en-GB", {
  timeZone: STORE_TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** Hôm nay theo múi giờ cửa hàng, không theo máy người dùng. */
export function getStoreToday() {
  return STORE_DATE_FORMAT.format(new Date());
}

/** Thời điểm ISO 8601 từ API → ngày theo múi giờ cửa hàng: “2026-10-06T07:00:00+00:00” → “2026-10-06”. */
export function toStoreDate(iso: string) {
  return STORE_DATE_FORMAT.format(new Date(iso));
}

/** Thời điểm ISO 8601 từ API → giờ theo múi giờ cửa hàng: “2026-10-06T07:00:00+00:00” → “14:00”. */
export function toStoreTime(iso: string) {
  return STORE_TIME_FORMAT.format(new Date(iso));
}

// Việt Nam không có giờ mùa hè nên độ lệch múi giờ cửa hàng luôn là +07:00.
const STORE_UTC_OFFSET = "+07:00";

/** Ngày “YYYY-MM-DD” và giờ “HH:mm” theo múi giờ cửa hàng → ISO 8601 gửi lên API: (“2026-10-06”, “14:00”) → “2026-10-06T14:00:00+07:00”. */
export function toStoreIso(date: string, time: string) {
  return `${date}T${time}:00${STORE_UTC_OFFSET}`;
}

export function isStoreDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

/** Cộng ngày lịch, không phụ thuộc múi giờ hoặc giờ địa phương của máy. */
export function addStoreDays(date: string, days: number) {
  const parsed = new Date(`${date}T00:00:00Z`);
  parsed.setUTCDate(parsed.getUTCDate() + days);
  return parsed.toISOString().slice(0, 10);
}
