// Kiểu dữ liệu chép đúng backend/docs/api/openapi.yaml (phần phiên đăng nhập).
import type { StaffRole } from "@/lib/staff-role";

export type Role = "Customer" | "Staff" | "Manager";

/** GET /me */
export type Me = {
  userId: string;
  userName: string;
  role: Role;
  staffRole?: StaffRole | null;
  fullName?: string | null;
  phone?: string | null;
  email?: string | null;
};

export type LoginRequest = {
  userName: string;
  password: string;
};

/** Phản hồi của POST /auth/login và POST /auth/refresh. */
export type TokenPair = {
  accessToken: string;
  refreshToken: string;
};

// Hai kiểu dưới đây là phản hồi của route handler `app/api/session/*` của web, không phải schema của openapi.yaml.
export type SessionLoginResponse = {
  accessToken: string;
  me: Me;
};

export type SessionRefreshResponse = {
  accessToken: string;
};

// ── Kiểu dùng chung ──
export type Species = "Dog" | "Cat" | "Rabbit" | "GuineaPig";
export type SizeGroup = "Small" | "Medium" | "Large";
export type Temperament = "Calm" | "Normal" | "Difficult";

export type PageInfo = { page: number; pageSize: number; total: number };
export type Page<T> = PageInfo & { items: T[] };

// ── Khách hàng (SW-04) ──
/** GET /customers – lễ tân tìm theo một phần số điện thoại. */
export type Customer = {
  customerId: string;
  fullName: string;
  phone: string;
  email?: string | null;
  isBookingLocked: boolean;
  hasAccount?: boolean;
};

export type CustomerPage = Page<Customer>;

/** Body của POST /customers/walk-in. */
export type WalkInRequest = { fullName: string; phone: string };

export type WalkInCreated = { customerId: string };

/** Body của POST /customers/{id}/account: kích hoạt tài khoản cho khách vãng lai. */
export type ActivateWalkInAccountRequest = {
  password: string;
  email?: string | null;
};

export type ActivateWalkInAccountResult = { userId: string };

// ── Thú cưng (SW-05) – giống customer-web ──
export type Pet = {
  petId: string;
  customerId: string;
  name: string;
  species: Species;
  breed: string;
  temperament: Temperament;
  weightKg: number;
  heightCm?: number | null;
  coatNote?: string | null;
  notes?: string | null;
  sizeGroup: SizeGroup;
  isActive: boolean;
};

export type PetPage = Page<Pet>;

/** Không có `sizeGroup` (hệ thống xác định – FR-PET-04); lễ tân bắt buộc gửi `customerId` khi tạo. */
export type PetRequest = {
  name: string;
  species: Species;
  breed: string;
  temperament?: Temperament;
  weightKg: number;
  /** Bắt buộc khi species = Dog. */
  heightCm?: number;
  coatNote?: string;
  notes?: string;
  customerId?: string;
};

export type PetSizeResult = {
  /** Chỉ có ở phản hồi tạo hồ sơ. */
  petId?: string;
  sizeGroup: SizeGroup;
};

// ── Danh mục dịch vụ (SW-14, SW-06) – giống customer-web ──
/** Giá, thời lượng, số nhân viên của một dịch vụ theo loài và nhóm kích cỡ (BR-11, BR-12). Giá là số nguyên VND. */
export type PricingRow = {
  species: Species;
  sizeGroup: SizeGroup;
  price: number;
  durationMinutes: number;
  staffRequired: number;
};

export type Service = {
  serviceId: string;
  name: string;
  description?: string | null;
  /** “HH:mm”. */
  latestStartTime: string;
  isActive: boolean;
  pricing: PricingRow[];
};

// ── Giá lưu trú (SW-06) ──
export type HotelPricingRow = {
  species: Species;
  sizeGroup: SizeGroup;
  pricePerNight: number;
  foodPerNight: number;
};

export type HotelPricing = {
  pricing: HotelPricingRow[];
  /** Phí phạt mỗi lần trả muộn, VND (BR-22). */
  lateFeePerBlock: number;
};

// ── Đặt lịch spa (SW-06) ──
export type SlotGroup = "Morning" | "Afternoon" | "Evening";
export type SlotStatus = "Available" | "Full" | "NotAccepted";
export type AppointmentType = "Spa" | "Hotel";
export type AppointmentStatus =
  | "Pending"
  | "Confirmed"
  | "Received"
  | "InProgress"
  | "InStay"
  | "Completed"
  | "Cancelled";

export type SlotInfo = {
  /** “HH:mm”. */
  time: string;
  group: SlotGroup;
  status: SlotStatus;
};

export type SpaSlots = {
  durationMinutes: number;
  staffRequired: number;
  bufferMinutes: number;
  slots: SlotInfo[];
};

/** Không có nhân viên (BR-10), tiền, trạng thái. Lễ tân đặt thay bắt buộc gửi `customerId` (khác customer-web). */
export type SpaBookingRequest = {
  petId: string;
  serviceIds: string[];
  /** ISO 8601 có độ lệch, ví dụ “2026-10-06T09:00:00+07:00”. */
  slotStart: string;
  customerId: string;
};

export type SpaBookingCreated = {
  appointmentId: string;
  type?: AppointmentType;
  status: AppointmentStatus;
  sizeGroup?: SizeGroup;
  slotStart?: string;
  slotEnd: string;
  staffRequired: number;
  /** VND. */
  estimatedAmount: number;
};

// ── Đặt lịch lưu trú (SW-06) ──
export type HotelAvailability = {
  /** Còn ít nhất một chuồng hợp loài, nhóm kích cỡ, trống trong cả các đêm (BR-21). */
  available: boolean;
  nights: number;
  /** Tiền lưu trú tạm tính, VND (BR-22). */
  estimatedAmount: number;
};

/** Lễ tân đặt thay bắt buộc gửi `customerId`. */
export type HotelBookingRequest = {
  petId: string;
  /** ISO 8601 có độ lệch, ví dụ “2026-10-16T09:00:00+07:00”. */
  plannedCheckIn: string;
  plannedCheckOut: string;
  customerId: string;
};

export type HotelBookingCreated = {
  appointmentId: string;
  status: AppointmentStatus;
  nights: number;
  /** VND. */
  estimatedAmount: number;
};

// ── Lịch hẹn: danh sách, chi tiết ──
export type CancelReason =
  | "CustomerCancelled"
  | "StoreUnable"
  | "CustomerBeyondDeadline"
  | "NoShow"
  | "CostNotConfirmed";

/** Thời điểm là ISO 8601 có độ lệch. Trường của loại lịch kia là null. */
export type Appointment = {
  appointmentId: string;
  type: AppointmentType;
  customerId: string;
  petId: string;
  customerName?: string;
  petName?: string;
  status: AppointmentStatus;
  /** Có giá trị ⇔ status = Cancelled. */
  cancelReason?: CancelReason | null;
  cancelledAt?: string | null;
  sizeGroup: SizeGroup;
  actualWeightKg?: number | null;
  /** Chỉ lịch Spa. */
  slotStart?: string | null;
  slotEnd?: string | null;
  staffRequired?: number | null;
  /** Chỉ lịch Hotel. */
  plannedCheckIn?: string | null;
  plannedCheckOut?: string | null;
  actualCheckOut?: string | null;
  cageId?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AppointmentPage = Page<Appointment>;

export type AppointmentServiceItem = {
  serviceId: string;
  name?: string;
  isDone: boolean;
  doneAt?: string | null;
  note?: string | null;
};

export type AppointmentStaffItem = {
  staffId: string;
  fullName?: string;
  isHolding: boolean;
  assignedAt?: string;
};

export type CostConfirmationStatus = "Pending" | "Accepted" | "Rejected" | "Expired";

export type CostConfirmation = {
  actualWeightKg: number;
  newSizeGroup: SizeGroup;
  /** VND. */
  oldAmount: number;
  newAmount: number;
  status: CostConfirmationStatus;
  createdAt?: string;
  expiresAt: string;
  respondedAt?: string | null;
};

export type AppointmentDetail = Appointment & {
  /** Chỉ lịch Spa. */
  services?: AppointmentServiceItem[];
  /** Chỉ lịch Spa; rỗng khi chưa xác nhận. */
  staff?: AppointmentStaffItem[];
  /** Yêu cầu xác nhận chi phí đang Pending (tối đa một mỗi lịch). */
  pendingCostConfirmation?: CostConfirmation | null;
};

// ── Thực hiện lịch spa (SW-11) ──
/** Phản hồi POST /appointments/{id}/start và /complete. Cùng tên với customer-web. */
export type StatusResult = { status: AppointmentStatus };

/** Body PATCH /appointments/{id}/services/{serviceId} – FR-EXE-03. */
export type ServiceProgressRequest = { isDone: boolean; note?: string };

// ── Ảnh minh chứng (FR-EXE-09) – cùng tên với customer-web ──
export type PhotoKind = "Before" | "After";

/** Một ảnh trong `GET /appointments/{id}/photos`; `url` là URL tạm thời (backend ký có hạn 1 giờ). */
export type Photo = {
  photoId: string;
  kind: PhotoKind;
  url: string;
  uploadedAt: string;
};

/** Phản hồi 201 của POST /appointments/{id}/photos. */
export type PhotoCreated = { photoId: string };

// ── Thanh toán ──
export type PaymentKind = "Spa" | "Stay" | "LateFee";
export type PaymentStatus = "Unpaid" | "Paid";
export type PaymentMethod = "Cash" | "BankQR" | "Online";

export type Payment = {
  paymentId: string;
  appointmentId: string;
  kind: PaymentKind;
  /** Số tiền phải trả (VND), do hệ thống tính. */
  amount: number;
  status: PaymentStatus;
  method?: PaymentMethod | null;
  receivedAmount?: number | null;
  paidAt?: string | null;
};

// Ba kiểu dưới cùng tên với manager-web (MW-10·D1).
/** Phương thức ghi nhận tại quầy; `Online` chỉ do cổng thanh toán xác nhận nên không có ở đây. */
export type CounterMethod = Extract<PaymentMethod, "Cash" | "BankQR">;

/** Body của POST /payments/{id}/counter. Không gửi `amount`: số tiền phải trả do backend xác định (BR-17). */
export type CounterPaymentRequest = {
  method: CounterMethod;
  /** Số tiền thực nhận (VND), phải từ số tiền phải trả trở lên. */
  receivedAmount: number;
};

/** Phản hồi của POST /payments/{id}/counter. */
export type PaymentStatusResult = { status: PaymentStatus };

// ── Tiếp nhận (SW-07) ──
export type WeightCheckResult = "OK" | "PRICE_DECREASED" | "NEEDS_CONFIRMATION";

/** Kết quả đối chiếu cân nặng thực tế với hồ sơ (BR-23). */
export type WeightCheck = {
  result: WeightCheckResult;
  newSizeGroup?: SizeGroup;
  /** VND. */
  oldAmount?: number;
  newAmount?: number;
  /** Hạn khách phản hồi chi phí mới; chỉ có khi `result` = NEEDS_CONFIRMATION. */
  expiresAt?: string;
  /**
   * Chỉ lịch lưu trú, khi nhóm kích cỡ của lịch đổi (`PRICE_DECREASED`): chuồng đã gán còn phù hợp nhóm mới.
   * `false` → quản lý gán chuồng khác hoặc từ chối lịch (FR-EXE-10, BR-21).
   */
  cageSuitable?: boolean;
};

/** Phản hồi POST /appointments/{id}/weight-check (lịch lưu trú). */
export type WeightCheckResponse = { weightCheck: WeightCheck };

/** Khách đồng ý (`true`) hoặc từ chối (`false`) chi phí mới – FR-EXE-11. Cùng tên với customer-web. */
export type CostConfirmationRespondRequest = { accept: boolean };

/** Phản hồi POST /appointments/{id}/cost-confirmation/respond. `cageSuitable` chỉ có ở lịch lưu trú khi `accept`. */
export type CostConfirmationRespondResult = {
  status: AppointmentStatus;
  cageSuitable?: boolean;
};

/** Phản hồi POST /appointments/{id}/check-in. `weightCheck` chỉ có ở lịch spa. */
export type CheckInResult = {
  status: AppointmentStatus;
  weightCheck?: WeightCheck;
};

/** Phản hồi 200 của POST /appointments/{id}/check-out: `status` = Completed; `lateFee` (VND) khi có phí trả muộn. */
export type CheckOutResult = {
  status: AppointmentStatus;
  lateFee?: number | null;
};

// ── Chuồng (SW-08; SW-02, SW-07, SW-10 tra mã chuồng của lịch lưu trú) ──
export type CageOccupant = {
  petId: string;
  petName: string;
  customerId: string;
  customerName: string;
  plannedCheckOut: string;
};

export type Cage = {
  cageId: string;
  code: string;
  species: Species;
  sizeGroup: SizeGroup;
  isActive: boolean;
  /** null = chuồng trống. */
  occupant?: CageOccupant | null;
};

export type CagePage = Page<Cage>;

// ── Thông báo ──
export type NotificationType =
  | "BookingReceived"
  | "ConfirmedAssigned"
  | "StatusChanged"
  | "Cancelled"
  | "PaymentRecorded"
  | "CostConfirmation";

export type Notification = {
  notificationId: string;
  type: NotificationType;
  appointmentId?: string | null;
  /** ≤ 500 ký tự, backend soạn sẵn. */
  message: string;
  isRead: boolean;
  createdAt: string;
};

/** `unread`: số thông báo chưa đọc của cả tài khoản, không chỉ trang này. */
export type NotificationPage = Page<Notification> & { unread: number };
