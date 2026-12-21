# Web nhân viên – Spa thú cưng

Next.js (App Router, TypeScript), TailwindCSS, Axios, TanStack Query, React Hook Form (WBS 1.6).
Dùng cho lễ tân (LT) và nhân viên spa (NVS); cùng một khung, menu hiển thị theo vai trò.

## Chạy trên máy

```bash
npm install
cp .env.example .env.local   # điền NEXT_PUBLIC_API_BASE_URL
npm run dev                  # http://localhost:3000
```

Kiểm tra trước khi tạo PR: `npm run lint`, `npx tsc --noEmit` và `npm run build`.

## Cấu trúc

| Thư mục | Nội dung |
| --- | --- |
| `app/(auth)` | SW-01 Đăng nhập (không có thanh trên) |
| `app/(main)` | Các màn hình có thanh trên (SW-02 → SW-15), nằm sau `SessionGate` |
| `app/api/session` | Route handler phiên đăng nhập: `login`, `refresh`, `logout` (cookie httpOnly) |
| `proxy.ts` | Chuyển hướng theo cookie phiên: chưa đăng nhập → `/dang-nhap` |
| `features/auth` | Màn SW-01 và quy tắc kiểm tra form đăng nhập |
| `features/customers` | SW-04 Khách hàng: tìm khách, ghi nhận khách vãng lai |
| `features/pets` | SW-05 Hồ sơ thú cưng (form, nhóm kích cỡ dự kiến) – phần form chép từ customer-web |
| `features/booking` | SW-06 Đặt lịch thay khách: tab Lịch spa, tab Lưu trú (phần lưu trú theo CW-07 của customer-web) |
| `features/services` | SW-14 Danh mục dịch vụ (chỉ xem) |
| `features/appointments` | SW-02 Lịch hẹn (nhân viên spa: lịch được phân công; lễ tân: lịch toàn cửa hàng theo ngày), SW-03 Chi tiết lịch hẹn – thẻ lịch hẹn chép từ customer-web |
| `features/check-in` | SW-07 Tiếp nhận: lịch hôm nay, tiếp nhận lịch spa kèm cân nặng thực tế, đối chiếu cân nặng lịch lưu trú, đếm ngược và ghi nhận phản hồi chi phí mới của khách (SW-07·D1) |
| `features/payments` | SW-09 Thanh toán tại quầy: khoản cần thu hôm nay (dựng từ lịch trong ngày, G-07), tiền mặt và chuyển khoản QR – hàm kiểm tra số tiền chép từ manager-web |
| `features/service-execution` | SW-11 Thực hiện dịch vụ (nhân viên spa): tải ảnh trước/sau, bắt đầu, đánh dấu từng dịch vụ, hoàn tất lịch spa |
| `lib/auth` | Phiên đăng nhập: token trong bộ nhớ, làm mới token, `SessionGate`, `useSession` |
| `next.config.ts` | Chuyển `/` về SW-02 Lịch hẹn (`redirects`) |
| `app/globals.css` | Token màu, chữ theo System Analysis mục 6.1 |
| `components/layout` | Thanh trên của web nhân viên, menu thả xuống, `PageHeader` |
| `components/ui`, `components/domain` | Thành phần dùng chung chép từ customer-web: `Button`, `Card`, `Field`, `ChoiceCard`, `Tag`, `Tabs`, `SegmentedControl`, `PetAvatar`, `DateStrip`, `SlotPicker`, `ServiceOption`, `PhotoTile`, `PhotoUpload`… |
| `components/feedback` | Hiển thị lỗi và gợi ý: `Alert`, `ErrorAlert`, `ForbiddenState`, `NotFoundState`, `FieldError`, toast |
| `lib/api` | `apiClient` (Axios), chuẩn hóa error envelope thành `ApiError`, hàm gọi API theo tài nguyên (`endpoints/`) |
| `lib/queries` | Khóa query và hook TanStack Query theo tài nguyên |
| `lib/format.ts`, `lib/labels.ts`, `lib/validation.ts` | Định dạng hiển thị, nhãn enum, luật kiểm tra form (giống customer-web) |
| `lib/time.ts` | Ngày giờ theo múi giờ cửa hàng `Asia/Ho_Chi_Minh` (giống customer-web) |
| `lib/image-resize.ts` | Thu nhỏ ảnh trước khi tải lên (cạnh dài 1600px, JPEG 0,8) |
| `lib/number-input.ts` | Đọc số tiền người dùng nhập (“250.000”) – chép từ manager-web |
| `lib/store-info.ts` | Thông tin tài khoản nhận chuyển khoản tại quầy và mã VietQR theo từng khoản cần thu cho SW-09 (G-16) |
| `lib/serving-customer.ts` | Khách đang phục vụ (SW-04 → SW-05, SW-06) |
| `lib/routes.ts` | Đường dẫn các màn hình SW-01 → SW-15 |
| `lib/staff-role.ts` | Vai trò nhân viên: lễ tân, nhân viên spa |
| `lib/route-access.ts` | Vai trò được vào từng màn hình (`ROUTE_ROLES`) |

## Phiên đăng nhập

Chạy được khi backend đang chạy và đã có tài khoản nhân viên (quản lý tạo ở Web quản lý).

- Refresh token nằm trong cookie httpOnly `ps_rt_staff` do route handler `app/api/session/*` đặt; access token chỉ giữ trong bộ nhớ.
  Không lưu token vào `localStorage` / `sessionStorage`.
- `apiClient` tự gắn `Authorization: Bearer`, gặp 401 thì làm mới token một lần rồi gửi lại; làm mới bị từ chối thì về `/dang-nhap`.
- `proxy.ts` chuyển hướng theo cookie; `SessionGate` (trong `app/(main)/layout.tsx`) kiểm tra phiên và vai trò thật qua `GET /me`.
- Chỉ tài khoản `role = Staff` có `staffRole` (`Receptionist` hoặc `SpaStaff`) được dùng web này (`isStaffAccount` trong `lib/auth/config.ts`).
  Đăng nhập đúng mật khẩu nhưng sai vai trò thì thu hồi token, không đặt cookie và báo "Tài khoản không có quyền truy cập web này".
- Cookie không tách theo cổng, nên mỗi web cần tên cookie riêng để chạy cả 3 web trên `localhost` cùng lúc. Nếu trùng tên,
  mở web này sẽ thấy cookie của web kia sai vai trò và thu hồi phiên của web kia; khóa `navigator.locks` cũng tách theo cổng,
  nên hai web làm mới cùng một refresh token có thể khiến backend thu hồi mọi phiên của tài khoản.
  Web nhân viên dùng `ps_rt_staff`; Web khách hàng và Web quản lý hiện cùng dùng `ps_rt`.
- Route handler chuyển tiếp `X-Forwarded-For` lên backend để giới hạn tốc độ theo từng người dùng. Khi triển khai, web phải nằm sau proxy đặt header này (Vercel đã làm); chạy local thì mọi người dùng chung một IP.
- Việc làm mới token được xếp hàng giữa các tab bằng `navigator.locks`: hai tab dùng chung một refresh token thì backend sẽ thu hồi cả phiên.
- Các màn trong `app/(main)` đặt `export const instant = false` (xem ghi chú trong `app/(main)/layout.tsx`).

## Menu và màn hình theo vai trò

- `ROUTE_ROLES` (`lib/route-access.ts`) khai báo vai trò được vào từng màn, theo Authorization mục 9. Menu (`NAV_ITEMS` trong
  `components/layout/header-nav.tsx`) và `SessionGate` cùng đọc bảng này.
- Chưa biết vai trò (đang tải `GET /me`) thì menu hiện khung xương, không hiện mục nào.
- Lễ tân hoặc nhân viên spa gõ thẳng đường dẫn của vai trò kia thì `SessionGate` hiện `ForbiddenState`. Việc này chỉ chạy khi trang
  đã tồn tại; đường dẫn chưa có trang thì Next.js trả 404.
- SW-11 (`/lich-hen/[appointmentId]/thuc-hien`) nằm dưới đường dẫn của SW-02 mà cả hai vai trò vào được, nên màn tự hiện
  `ForbiddenState` cho lễ tân.
- Ẩn menu và chặn màn chỉ là giao diện; quyền thật luôn do backend kiểm tra.

## Gọi API và hiển thị lỗi

Phần này giống Web khách hàng để 3 web dùng chung một cách:

- Mọi lời gọi backend dùng `apiClient`; lỗi trả ra luôn là `ApiError` (`kind`, `status`, `code`, `title`, `detail`).
- `getErrorMessage(error)` trả câu hiển thị theo mục 6.6: mất mạng / 5xx → câu chung, 429 → nhắc thử lại sau,
  403 `FORBIDDEN` → không có quyền, còn lại → `detail` (thiếu thì `title`) của envelope.
- 409: dùng `<ErrorAlert error={error} />` ngay tại chỗ thao tác rồi tải lại dữ liệu liên quan.
- 403: dùng `<ForbiddenState />` thay cho nội dung trang (kiểm tra bằng `isForbiddenError`).
- Kết quả tức thời: `useToast().showSuccess(...)` (tự ẩn) hoặc `useToast().showError(error)` (giữ đến khi đóng).
- Lỗi của ô nhập (React Hook Form): `<FieldError id="..." message={errors.field?.message} />`.
- TanStack Query không thử lại lỗi 4xx.

## Khách đang phục vụ

- API chưa có `GET /customers/{id}` (UI-Screens G-14), nên khách lễ tân chọn ở SW-04 được giữ trong `sessionStorage`
  (khóa `ps.servingCustomer`, chỉ thông tin hiển thị) để SW-05 và SW-06 dùng tiếp. Tải lại trang vẫn còn, đóng tab thì mất.
- Đăng xuất hoặc hết phiên thì xóa (`clearServingCustomer` trong `useSession`).

## Ảnh minh chứng (SW-11)

- Chỉ nhận `image/*`, tối đa 50 MB (cùng giới hạn backend), kiểm tra trên tệp gốc. Ảnh được thu nhỏ bằng `canvas`
  (`lib/image-resize.ts`) trước khi gửi; trình duyệt không đọc được định dạng (ví dụ HEIC trên Chrome) thì gửi nguyên tệp.
- Gửi `FormData { kind, file }` với header `multipart/form-data`: `apiClient` mặc định gửi JSON, giữ header đó thì Axios
  đổi `FormData` thành JSON.
- Ảnh xem bằng URL tạm thời của `GET /appointments/{id}/photos` qua thẻ `img` thường; URL được dùng lại trong 40 phút,
  ảnh không tải được thì lấy URL mới (`refreshUrls`), giống customer-web.
- “Hợp lệ” của ảnh trước = lịch đang mở đã có ảnh `Before` (UI-Screens G-13); điều kiện cuối cùng do backend kiểm tra
  (409 `PHOTO_REQUIRED`).
- Đường dẫn SW-05 chứa `customerId`; khác khách đang phục vụ thì màn hiện "Chưa chọn khách hàng" và nút về SW-04.
- SW-06 cũng vậy: chưa chọn khách, hoặc `?customerId=` khác khách đang phục vụ, thì hiện "Chưa chọn khách hàng" và nút "Tìm khách".
  Lịch spa và lưu trú gửi kèm `customerId` của khách đang phục vụ (lễ tân đặt thay, không áp dụng khóa tự đặt lịch).
- Nhãn "Khách vãng lai" chỉ biết khi vừa ghi nhận ở SW-04 (API tìm khách không cho biết – G-05); chọn lại chính khách đó ở
  thẻ khách thì nhãn được giữ.
