// Kiểu dữ liệu chép đúng backend/docs/api/openapi.yaml (phần phiên đăng nhập, danh mục dịch vụ, chuồng, giá lưu trú và nhân viên).

export type Role = "Customer" | "Staff" | "Manager";
export type StaffRole = "Receptionist" | "SpaStaff";
export type Species = "Dog" | "Cat" | "Rabbit" | "GuineaPig";
export type SizeGroup = "Small" | "Medium" | "Large";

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

// ── Danh mục dịch vụ (FR-SVC) ──

/** Giá, thời lượng, số nhân viên của một dịch vụ cho một loài và một nhóm kích cỡ. Giá là số nguyên VND. */
export type PricingRow = {
  species: Species;
  sizeGroup: SizeGroup;
  price: number;
  durationMinutes: number;
  staffRequired: 1 | 2;
};

/** GET /services – Quản lý nhận cả dịch vụ đã ngừng (`isActive = false`). */
export type Service = {
  serviceId: string;
  name: string;
  description?: string | null;
  /** Mốc giờ bắt đầu muộn nhất, dạng HH:mm. */
  latestStartTime: string;
  isActive: boolean;
  pricing: PricingRow[];
};

/** Body của POST /services và PUT /services/{id}. */
export type ServiceRequest = {
  name: string;
  description?: string;
  latestStartTime: string;
  pricing: PricingRow[];
};

export type ServiceCreated = { serviceId: string };

/** Body của PATCH /services/{id}/status. */
export type ActiveToggleRequest = { isActive: boolean };

// ── Chuồng và giá lưu trú (FR-HTL-01 → 03) ──

/** Giá lưu trú và giá thức ăn mỗi đêm của một loài và một nhóm kích cỡ (BR-22). Giá là số nguyên VND. */
export type HotelPricingRow = {
  species: Species;
  sizeGroup: SizeGroup;
  pricePerNight: number;
  foodPerNight: number;
};

/** GET và PUT /hotel/pricing. `lateFeePerBlock` là phí phạt mỗi lần trả muộn, VND (BR-22). */
export type HotelPricing = {
  pricing: HotelPricingRow[];
  lateFeePerBlock: number;
};

/** Thú cưng đang lưu trú trong chuồng (`occupant` của GET /cages): chỉ lịch `InStay` có `cageId` mới được tính là đang chứa. */
export type CageOccupant = {
  petId: string;
  petName: string;
  customerId: string;
  customerName: string;
  plannedCheckOut: string;
};

/** Chuồng. `occupant` (đang chứa) chỉ có ở GET /cages (FR-HTL-08); chuồng đề xuất của lịch lưu trú không có trường này. */
export type Cage = {
  cageId: string;
  code: string;
  species: Species;
  sizeGroup: SizeGroup;
  isActive: boolean;
  /** `null` hoặc vắng mặt khi chuồng trống. */
  occupant?: CageOccupant | null;
};

/** Body của POST /cages. */
export type CageCreateRequest = {
  code: string;
  species: Species;
  sizeGroup: SizeGroup;
};

/** Body của PUT /cages/{id}: mọi trường tùy chọn, chỉ trường được gửi mới đổi. */
export type CageUpdateRequest = Partial<CageCreateRequest>;

export type CageCreated = { cageId: string };

// ── Khách hàng (FR-ACC-05, FR-BOOK-06, FR-BOOK-07) ──

/** Tình trạng tài khoản của khách (Quan-ly-khach-hang/02 mục 3.1); `NoAccount` là khách vãng lai do lễ tân ghi nhận. */
export type CustomerAccountStatus = "Active" | "Locked" | "NoAccount";

/** Thứ tự sắp xếp của GET /customers (chỉ Quản lý). */
export type CustomerSort = "CreatedAtDesc" | "NameAsc" | "LastAppointmentDesc";

/** Tham số GET /customers của Quản lý; bỏ trống là không lọc. */
export type CustomerListParams = {
  search?: string;
  accountStatus?: CustomerAccountStatus;
  bookingLocked?: boolean;
  sort?: CustomerSort;
  page: number;
  pageSize: number;
};

/** Một khách trong `items` của GET /customers (Quan-ly-khach-hang/02 mục 3.1). */
export type Customer = {
  customerId: string;
  fullName: string;
  phone: string;
  email?: string | null;
  hasAccount: boolean;
  accountStatus: CustomerAccountStatus;
  isBookingLocked: boolean;
  createdAt: string;
  /** Số thú cưng đang hoạt động. */
  petCount: number;
  /** Tổng số lịch hẹn, mọi trạng thái. */
  appointmentCount: number;
  /** Mốc hẹn lớn nhất (giờ bắt đầu lịch spa hoặc ngày nhận lưu trú); `null` khi chưa có lịch. */
  lastAppointmentAt?: string | null;
};

/** Số trên chip lọc MW-09: đếm trên toàn bộ khách, không áp tìm kiếm và bộ lọc. */
export type CustomerCounts = {
  all: number;
  active: number;
  locked: number;
  noAccount: number;
  bookingLocked: number;
};

/** GET /customers của Quản lý: một trang khách kèm `counts` (lễ tân không có `counts`). */
export type CustomerPage = Page<Customer> & { counts?: CustomerCounts | null };

/** Số liệu lịch hẹn và thanh toán của một khách trong GET /customers/{id} (Quan-ly-khach-hang/02 mục 3.2). */
export type CustomerStats = {
  totalAppointments: number;
  /** Lịch Chờ xác nhận, Đã xác nhận, Đã tiếp nhận, Đang thực hiện, Đang lưu trú. */
  upcoming: number;
  completed: number;
  cancelled: number;
  /** Mọi lịch bị hủy vì vắng mặt. */
  noShowTotal: number;
  /** Tổng các khoản Đã thanh toán, số nguyên VND. */
  totalPaid: number;
};

/** Một hồ sơ thú cưng trong `pets` của GET /customers/{id}; gồm cả hồ sơ đã gỡ (`isActive = false`, BR-25). */
export type CustomerPet = {
  petId: string;
  name: string;
  species: Species;
  breed?: string | null;
  sizeGroup: SizeGroup;
  weightKg: number;
  isActive: boolean;
};

/** Một lịch trong `recentAppointments` của GET /customers/{id}: 10 lịch mới nhất theo `startAt`. */
export type CustomerRecentAppointment = {
  appointmentId: string;
  type: AppointmentType;
  petName: string;
  status: AppointmentStatus;
  cancelReason?: CancelReason | null;
  /** Giờ bắt đầu lịch spa hoặc ngày nhận lưu trú. */
  startAt: string;
  /** Giờ kết thúc lịch spa hoặc ngày trả lưu trú. */
  endAt?: string | null;
};

/** GET /customers/{id} – chỉ Quản lý (FR-ACC-06; Quan-ly-khach-hang/02 mục 3.2). */
export type CustomerDetail = {
  customerId: string;
  fullName: string;
  phone: string;
  email?: string | null;
  createdAt: string;
  hasAccount: boolean;
  accountStatus: CustomerAccountStatus;
  /** Có khi tài khoản đang bị khóa (FR-ACC-07, BR-28). */
  accountLockedAt?: string | null;
  accountLockReason?: string | null;
  isBookingLocked: boolean;
  bookingLockedAt?: string | null;
  /** Số lần vắng mặt trong `noShowWindowDays` ngày gần nhất (cùng cách đếm với tác vụ tự khóa FR-BOOK-06). */
  noShowCountInWindow: number;
  noShowWindowDays: number;
  stats: CustomerStats;
  pets: CustomerPet[];
  recentAppointments: CustomerRecentAppointment[];
};

/** Phản hồi 200 của POST /customers/{id}/lock-account: số lịch sắp tới của khách, giữ nguyên sau khi khóa (BR-28). */
export type LockCustomerAccountResult = {
  upcomingAppointmentCount: number;
};

/** Body của POST /customers/{id}/account: kích hoạt tài khoản cho khách vãng lai. */
export type ActivateWalkInAccountRequest = {
  password: string;
  email?: string | null;
};

/** Phản hồi 201 của POST /customers/{id}/account. */
export type ActivateWalkInAccountResult = {
  userId: string;
};

// ── Nhân viên (FR-STF-01 → 03) ──

/** Một nhân viên trong `items` của GET /staff (gồm cả người đã vô hiệu hóa). Chưa có ngày tạo, ngày vô hiệu hóa (UI-Screens G-09). */
export type StaffMember = {
  staffId: string;
  /** Số điện thoại, dùng làm tên đăng nhập. */
  userName: string;
  fullName: string;
  staffRole: StaffRole;
  isActive: boolean;
};

/** Phản hồi của GET /staff: thông tin trang (PageInfo) kèm `items`. */
export type StaffPage = {
  page: number;
  pageSize: number;
  total: number;
  items: StaffMember[];
};

/** Một ca làm của nhân viên spa trong `items` của GET /work-shifts (schema WorkShift). */
export type WorkShift = {
  shiftId: string;
  staffId: string;
  shiftStart: string;
  shiftEnd: string;
};

/** Phản hồi của GET /work-shifts. */
export type WorkShiftPage = Page<WorkShift>;

/** Body của POST /staff. Không có `role`: backend luôn đặt Role = Staff (API-Notes 3). */
export type StaffCreateRequest = {
  userName: string;
  fullName: string;
  staffRole: StaffRole;
  password: string;
};

export type StaffCreated = { staffId: string };

/** Body của PUT /staff/{id}. Số điện thoại không đổi ở endpoint này. */
export type StaffUpdateRequest = {
  fullName: string;
  staffRole: StaffRole;
};

/** Phản hồi của POST /staff/{id}/deactivate: số lịch spa “Đã xác nhận” đã về “Chờ xác nhận” (BR-27). */
export type DeactivateResult = { returnedToPending: number };

// ── Lịch hẹn và hồ sơ thú cưng (FR-ASG-01, FR-PET-02) ──
export type Temperament = "Calm" | "Normal" | "Difficult";
export type AppointmentType = "Spa" | "Hotel";
export type AppointmentStatus =
  | "Pending"
  | "Confirmed"
  | "Received"
  | "InProgress"
  | "InStay"
  | "Completed"
  | "Cancelled";

/** Thông tin trang (PageInfo) của các phản hồi danh sách; `items` là phần tử của trang. */
export type PageInfo = { page: number; pageSize: number; total: number };
export type Page<T> = PageInfo & { items: T[] };

/**
 * Một dòng của GET /appointments (schema Appointment). Chỉ khai báo các trường MW-03, MW-04 dùng;
 * thêm trường khi màn khác cần. `customerName`, `petName` là trường đề xuất của openapi nhưng backend đã trả.
 * Lịch Spa có `slotStart`/`slotEnd`; lịch Hotel có `plannedCheckIn`/`plannedCheckOut`.
 */
export type Appointment = {
  appointmentId: string;
  type: AppointmentType;
  customerId: string;
  petId: string;
  customerName?: string;
  petName?: string;
  status: AppointmentStatus;
  sizeGroup: SizeGroup;
  /** Cân nặng ghi nhận khi tiếp nhận (spa) hoặc đối chiếu cân nặng (lưu trú); `null` khi chưa ghi nhận. */
  actualWeightKg?: number | null;
  slotStart?: string | null;
  slotEnd?: string | null;
  plannedCheckIn?: string | null;
  plannedCheckOut?: string | null;
  /** Chỉ lịch lưu trú; giờ trả thực tế, có giá trị từ lần gọi check-out đầu tiên. */
  actualCheckOut?: string | null;
  /** Chỉ lịch lưu trú; mã chuồng tra trong `GET /cages` theo `cageId` (UI-Screens G-05). */
  cageId?: string | null;
  /** Lý do hủy khi `status = Cancelled` (MW-03 hiện ở dòng phụ của cột Trạng thái). */
  cancelReason?: CancelReason | null;
  cancelledAt?: string | null;
  createdAt: string;
};

/** Phản hồi của GET /appointments. */
export type AppointmentPage = Page<Appointment>;

/** GET /pets/{petId} (schema Pet). Quản lý chỉ xem (FR-PET-02). */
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

// ── Đề xuất chuồng, xác nhận, từ chối lịch lưu trú (FR-HTL-05, FR-HTL-06) ──

/**
 * GET /appointments/{id}/suggestions của lịch lưu trú (schema HotelSuggestions). `cage` là `null` khi không còn chuồng
 * phù hợp trống trong cả các đêm (backend trả `{ "cage": null }`, openapi ghi bắt buộc); vắng mặt cũng coi như không có.
 */
export type HotelSuggestions = { cage?: Cage | null };

/** Body của POST /appointments/{id}/confirm cho lịch lưu trú (schema ConfirmHotelRequest). */
export type ConfirmHotelRequest = { cageId: string };

/** Phản hồi của POST /appointments/{id}/confirm (schema StatusResult). */
export type StatusResult = { status: AppointmentStatus };

/** Phản hồi của POST /appointments/{id}/reject (schema RejectResult). */
export type RejectResult = { status: "Cancelled"; reason: "StoreUnable" };

// ── Đề xuất nhân viên, xác nhận lịch spa (FR-ASG-01 → 03) ──

/** Một dòng của `suggested` / `alternatives` trong GET /appointments/{id}/suggestions của lịch spa (schema StaffSuggestion). */
export type StaffSuggestion = {
  staffId: string;
  fullName: string;
  /** Số lịch được phân công trong `Suggest.LookbackDays` (30) ngày gần nhất. */
  recentAssignmentCount?: number;
};

/**
 * GET /appointments/{id}/suggestions của lịch spa (schema SpaSuggestions). `suggested` là đủ `staffRequired` người (ít hơn khi cửa hàng
 * không đủ nhân viên phù hợp); `alternatives` là các nhân viên phù hợp còn lại. Cả hai chỉ gồm người có ca phủ khung giờ và không trùng lịch.
 */
export type SpaSuggestions = {
  staffRequired: 1 | 2;
  suggested: StaffSuggestion[];
  alternatives: StaffSuggestion[];
};

/** Body của POST /appointments/{id}/confirm cho lịch spa (schema ConfirmSpaRequest). `confirmOutOfShift` chỉ gửi `true` sau khi Quản lý đồng ý (MW-04·D2). */
export type ConfirmSpaRequest = {
  staffIds: string[];
  confirmOutOfShift?: true;
};

/** Một dịch vụ trong `services` của GET /appointments/{id} (schema AppointmentServiceItem); lịch spa mới có. */
export type AppointmentServiceItem = {
  serviceId: string;
  name?: string;
  isDone: boolean;
  doneAt?: string | null;
  note?: string | null;
};

/** Lý do hủy lịch hẹn (schema CancelReason). */
export type CancelReason = "CustomerCancelled" | "StoreUnable" | "CustomerBeyondDeadline" | "NoShow" | "CostNotConfirmed";

/** Hai lý do Quản lý được gửi ở POST /appointments/{id}/cancel (schema ManagerCancelReason). */
export type ManagerCancelReason = "StoreUnable" | "CustomerBeyondDeadline";

/** Một nhân viên trong `staff` của GET /appointments/{id} (schema AppointmentStaffItem); lịch spa mới có, rỗng khi chưa xác nhận. */
export type AppointmentStaffItem = {
  staffId: string;
  fullName: string;
  /** `true` khi nhân viên đang giữ chỗ cho lịch (lịch chưa Hoàn tất, chưa Đã hủy). */
  isHolding: boolean;
  assignedAt: string;
};

/**
 * GET /appointments/{id} (schema AppointmentDetail). Khai báo `services` (MW-04 nêu tên dịch vụ, tính tạm tính) và các trường
 * MW-05 dùng để hiển thị đầu trang và để đổi, hủy lịch (thẻ 148).
 */
export type AppointmentDetail = Appointment & {
  services?: AppointmentServiceItem[];
  staff?: AppointmentStaffItem[];
  /** Yêu cầu xác nhận chi phí mới đang chờ khách (FR-EXE-10, FR-EXE-11). */
  pendingCostConfirmation?: {
    expiresAt: string;
    newSizeGroup?: SizeGroup;
    oldAmount?: number;
    newAmount?: number;
  } | null;
  /** Số nhân viên cần của lịch spa. */
  staffRequired?: number | null;
};

// ── Ảnh minh chứng (FR-EXE-09) ──
export type PhotoKind = "Before" | "After";

/** Một ảnh trong `GET /appointments/{id}/photos`; `url` là URL tạm thời (backend ký có hạn 1 giờ). */
export type Photo = {
  photoId: string;
  kind: PhotoKind;
  url: string;
  uploadedAt: string;
};

// ── Thực hiện lịch hẹn (FR-EXE-05, MW-05 vùng 7) – cùng tên với staff-web ──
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
  /** Chỉ lịch lưu trú, khi `PRICE_DECREASED`: `false` → chuồng đã gán không còn phù hợp nhóm mới (BR-21). */
  cageSuitable?: boolean;
};

/** Phản hồi POST /appointments/{id}/weight-check (lịch lưu trú). */
export type WeightCheckResponse = { weightCheck: WeightCheck };

/** Phản hồi POST /appointments/{id}/check-in. `weightCheck` chỉ có ở lịch spa. */
export type CheckInResult = {
  status: AppointmentStatus;
  weightCheck?: WeightCheck;
};

/** Phản hồi POST /appointments/{id}/check-out. `lateFee` là phí trả muộn (VND) nếu có. */
export type CheckOutResult = {
  status: AppointmentStatus;
  lateFee?: number;
};

/** Body của POST /appointments/{id}/cancel khi Quản lý gọi: bắt buộc có `reason` (schema CancelRequest). */
export type CancelRequest = { reason: ManagerCancelReason };

/**
 * Body PUT /appointments/{id} của lịch spa khi Quản lý gọi. Backend bắt buộc đủ `slotStart`, `petId`, `serviceIds` (giá trị cũ nếu không đổi);
 * `staffIds` chỉ có hiệu lực với lịch Đã xác nhận (bỏ trống thì giữ nhân viên hiện tại); `confirmOutOfShift` chỉ gửi `true` sau khi Quản lý đồng ý.
 */
export type UpdateSpaAppointmentRequest = {
  slotStart: string;
  petId: string;
  serviceIds: string[];
  staffIds?: string[];
  confirmOutOfShift?: true;
};

/**
 * Body PUT /appointments/{id} của lịch lưu trú: bắt buộc đủ `plannedCheckIn`, `plannedCheckOut`, `petId`. Không gửi `cageId` thì giữ chuồng hiện tại;
 * `cageId` chỉ Quản lý gửi và chỉ có tác dụng với lịch Đã xác nhận (lịch Chờ xác nhận bỏ qua).
 */
export type UpdateHotelAppointmentRequest = {
  plannedCheckIn: string;
  plannedCheckOut: string;
  petId: string;
  cageId?: string;
};

export type UpdateAppointmentRequest = UpdateSpaAppointmentRequest | UpdateHotelAppointmentRequest;

// ── Thanh toán (FR-PAY-02, FR-PAY-04) ──
export type PaymentKind = "Spa" | "Stay" | "LateFee";
export type PaymentStatus = "Unpaid" | "Paid";
export type PaymentMethod = "Cash" | "BankQR" | "Online";

/** Một khoản thanh toán của GET /payments (schema Payment). Chưa có tên thú cưng, tên khách, người xác nhận (UI-Screens G-07). */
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

/** Phản hồi của GET /payments. */
export type PaymentPage = Page<Payment>;

/** Phương thức ghi nhận tại quầy; `Online` chỉ do cổng thanh toán xác nhận nên không có ở đây. */
export type CounterMethod = Extract<PaymentMethod, "Cash" | "BankQR">;

/** Body của POST /payments/{id}/counter. Không gửi `amount`: số tiền phải trả do backend xác định (BR-17). */
export type CounterPaymentRequest = {
  method: CounterMethod;
  /** Số tiền khách đưa (VND), phải từ số tiền phải trả trở lên. */
  receivedAmount: number;
};

/** Phản hồi của POST /payments/{id}/counter. */
export type PaymentStatusResult = { status: PaymentStatus };
