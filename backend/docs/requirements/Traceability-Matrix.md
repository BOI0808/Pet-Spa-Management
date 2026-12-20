# Ma trận truy vết yêu cầu (RTM) – Hệ thống quản lý spa thú cưng

> **CR-07 · 20/12/2026 · `main` `934d5bd`**
> 66 FR và 28 BR thuộc phạm vi yêu cầu SE214. Hai FR mở rộng của SA theo dõi riêng. Các dòng CR-07 mô tả bằng chứng mã nguồn và ca thử dự kiến, chưa xác nhận kết quả chạy.

Tài liệu kỹ thuật bàn giao (ID 181 – WBS 1.9.2) · Phiên bản 1.0 · Lập ngày 07/12/2026  
Bản nền đối chiếu với mã nguồn nhánh `develop` tại commit `02fe540` (07/12/2026).

Căn cứ: *Requirements & Business Analysis v2* (**R2**, `Requirements_Business_Analysis_v2.md`), *Use Case* (`Usecase.md`), *System Analysis & UI Design v1.3* (**SA**), `frontend/docs/design/UI-Screens.md`, `backend/docs/api/openapi.yaml`, mã nguồn backend và 3 Web, bộ kiểm thử xUnit và Postman.

---

## 1. Cách đọc

Mỗi yêu cầu chức năng (FR) được truy vết theo chiều xuôi:

```
FR (R2 4.2) → BR (R2 3.4) → UC (Usecase.md) → Màn hình (UI-Screens) → API (openapi.yaml) → Controller (backend) → Kiểm thử (xUnit, Postman)
```

| Cột | Nguồn | Ghi chú |
| --- | --- | --- |
| BR | Dòng "Quy tắc nghiệp vụ" trong mục FR của R2 | FR bổ sung (FR-STF-04, FR-CFG-01) lấy BR theo UC-35, UC-36. |
| UC | Dòng "Tham chiếu" của từng UC trong `Usecase.md` | |
| Màn hình | Dòng "Tham chiếu" của từng màn trong `UI-Screens.md` | CW = Web Khách hàng, SW = Web Nhân viên, MW = Web Quản lý. |
| API | Thuộc tính `x-fr` của từng operation trong `openapi.yaml` | Controller.Action lấy từ `backend/src/PetSpa.Api/Controllers`. |
| Unit test | Lớp test trong `backend/tests` | Tên lớp; một lớp có thể phủ nhiều FR. |
| Postman | Folder trong `backend/docs/api/Pet-Spa-Management-API.postman_collection.json` | Kết quả chạy: `Postman-Regression-Report.md`, `BusinessRule-Test-Report.md`, `Concurrency-Test-Report.md`. |
| Trạng thái | Bản nền 07/12 và CR-07 ngày 20/12/2026 | **Đạt**: backend và mọi màn hình liên quan đã hiện thực. **Một phần**: còn màn hình hoặc tích hợp chưa làm (ghi rõ). **Chưa**: chưa có API lẫn giao diện. |

Ký hiệu vai trò: KH khách hàng, LT lễ tân, NVS nhân viên spa, QL quản lý.

---

## 2. Tổng hợp độ phủ

| Hạng mục | Tổng | Đạt | Một phần | Chưa |
| --- | --- | --- | --- | --- |
| FR nền trước CR-07 | 61 | 59 | 2 (FR-ACC-03, FR-PAY-03) | 0 |
| FR-ACC-05 → FR-ACC-09 | 5 | Chờ kiểm thử | Còn chênh lệch ở FR-ACC-05, 06, 07 | Xem mục 7 |
| FR bổ sung theo SA (X-01, X-09) | 2 | 0 | 1 (FR-STF-04) | 1 (FR-CFG-01) |
| BR (BR-01 → BR-28) | 28 | 27 BR ở bản nền | BR-28 có ca thử, chờ minh chứng chạy | – |
| UC nền (UC-01 → UC-36) | 36 | 32 | UC-03 (thiếu SW-15, MW-11), UC-24 (chỉ VNPAY), UC-35 (thiếu MW-12) | UC-36 |
| Màn hình bản nền (CW 13, SW 15, MW 13) | 41 | 37 | – | 4 (SW-15, MW-11, MW-12, MW-13) |
| Endpoint trong `openapi.yaml` | 67 | 63 có route tương ứng | – | 4 (`GET /config`, `PUT /config`, `GET /health`, `POST /payments/ipn/momo`) |
| Mã lỗi trong `ErrorCodes` (backend) | 28 | 28 có trong SA 5.1.2, `openapi.yaml`, `API-Notes.md` | – | – |
| Kiểm thử backend ngày 07/12 (trước CR-07) | 516 phương thức test xUnit (444 `[Fact]`, 72 `[Theory]`, trong 44 tệp) · 12 folder Postman, 761/765 request đạt ở lượt hồi quy (4 request đỏ do thời điểm job nền, không phải lỗi backend) | | | |

Chi tiết các mục chưa đạt ở mục 7.

---

## 3. Ma trận xuôi: FR → BR → UC → màn hình → API → kiểm thử

### 3.1 Tài khoản (R2 4.2.1; BP-01)

| FR | Yêu cầu | BR | UC | Màn hình | API (Controller.Action) | Unit test (xUnit) | Postman | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| FR-ACC-01 | Đăng ký tài khoản khách hàng | BR-01 | UC-01 | CW-01 | `POST /auth/register` Auth.Register | – | 01 Auth | **Đạt** |
| FR-ACC-02 | Đăng nhập và làm mới phiên | BR-28 | UC-02 | CW-02, SW-01, MW-01 | `POST /auth/login` Auth.Login và `POST /auth/refresh` Auth.Refresh | – | 01 Auth, 13 KH-02…04, KH-10b | Đã có luồng nền, chờ hồi quy CR-07 |
| FR-ACC-03 | Cập nhật thông tin cá nhân khách hàng | BR-16 | UC-03 | CW-13, SW-15, MW-11 | `GET /me` Me.Get<br>`PUT /me` Me.Update | `AccountServiceMeTests` | 01 Accounts | **Một phần**. Backend và CW-13 xong; SW-15 chưa có trang (route `/ho-so` 404), MW-11 là trang tạm. |
| FR-ACC-04 | Lễ tân ghi nhận khách vãng lai | BR-01 | UC-04 | SW-04 | `GET /customers` Customers.Search<br>`POST /customers/walk-in` Customers.CreateWalkIn | – | 01 Accounts | **Đạt** |
| FR-ACC-05 | Xem danh sách khách | BR-15, BR-16, BR-28 | BP-01 mở rộng | MW12 | `GET /customers` Customers.Search | CustomerQueryTranslationTests | 13 DS-01, DS-15 | Thiếu số lần vắng mặt trên danh sách. MW-TC-070, 071 |
| FR-ACC-06 | Tìm kiếm và lọc | BR-16 | BP-01 mở rộng | MW12, F17 | `GET /customers` Customers.Search | CustomerQueryTranslationTests | 13 DS-02…07, 09, 10, 14 | Chưa lọc riêng mọi khách đã đăng ký. MW-TC-072…074 |
| FR-ACC-07 | Xem chi tiết | BR-15, BR-16, BR-28 | BP-01 mở rộng | MW13 | `GET /customers/{id}` Customers.GetById | CustomerQueryTranslationTests | 13 CT-01, 06, 07a…c, 08 | Giới hạn 10 lịch. MW-TC-075 |
| FR-ACC-08 | Khóa tài khoản | BR-28 | BP-01 mở rộng | MW12, MW13, F18 | `POST /customers/{id}/lock-account` Customers.LockAccount | AccountServiceAccountLockTests | 13 KH-01…07, KH-14 | Chờ bằng chứng. MW-TC-071, 076, 077 |
| FR-ACC-09 | Mở tài khoản | BR-15, BR-28 | BP-01 mở rộng | MW12, MW13, F19 | `POST /customers/{id}/unlock-account` Customers.UnlockAccount | AccountServiceAccountLockTests | 13 KH-10a, 10b, 11 | Chờ bằng chứng. MW-TC-078, 079 |

### 3.2 Hồ sơ thú cưng (R2 4.2.2; BP-02)

| FR | Yêu cầu | BR | UC | Màn hình | API (Controller.Action) | Unit test (xUnit) | Postman | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| FR-PET-01 | Tạo hồ sơ thú cưng | BR-01, BR-02, BR-19 | UC-05 | CW-05, SW-05 | `POST /pets` Pets.Create | – | 03.1 | **Đạt** |
| FR-PET-02 | Xem và cập nhật hồ sơ thú cưng | BR-16, BR-19 | UC-06 | CW-04, CW-05, SW-03, SW-05 | `GET /pets` Pets.List<br>`GET /pets/{id}` Pets.GetById<br>`PUT /pets/{id}` Pets.Update | – | 03.2 | **Đạt** |
| FR-PET-03 | Gỡ bỏ hồ sơ thú cưng | BR-16, BR-25 | UC-07 | CW-04 | `DELETE /pets/{id}` Pets.Delete | – | 03.3, 03.4 | **Đạt** |
| FR-PET-04 | Hệ thống xác định nhóm kích cỡ thú cưng | BR-19 | UC-05, UC-06 | CW-05, SW-05 | `POST /pets` Pets.Create<br>`PUT /pets/{id}` Pets.Update | `PetDetermineSizeGroupTests` | 03.1 | **Đạt** |

### 3.3 Danh mục dịch vụ (R2 4.2.3; BP-03)

| FR | Yêu cầu | BR | UC | Màn hình | API (Controller.Action) | Unit test (xUnit) | Postman | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| FR-SVC-01 | Thêm dịch vụ mới | BR-11, BR-12, BR-19 | UC-08 | MW-06 | `POST /services` Services.Create | `PricingServiceTests` | 04 | **Đạt** |
| FR-SVC-02 | Chỉnh sửa dịch vụ | BR-11, BR-12, BR-19 | UC-08 | MW-06 | `PUT /services/{id}` Services.Update | `PricingServiceTests` | 04 | **Đạt** |
| FR-SVC-03 | Ngừng cung cấp dịch vụ | – | UC-08 | MW-06 | `PATCH /services/{id}/status` Services.SetStatus | – | 04 | **Đạt** |
| FR-SVC-04 | Xem danh mục dịch vụ | BR-11, BR-12 | UC-09 | CW-03, SW-14, MW-06 | `GET /services` Services.List | – | 04 | **Đạt** |

### 3.4 Đặt lịch spa (R2 4.2.4; BP-04)

| FR | Yêu cầu | BR | UC | Màn hình | API (Controller.Action) | Unit test (xUnit) | Postman | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| FR-BOOK-01 | Chọn thú cưng và dịch vụ cho lịch hẹn spa | BR-02, BR-11 | UC-10 | CW-06, SW-06 | `GET /spa/slots` SpaSlots.GetSlots | `SlotServiceTests` | 06.S | **Đạt** |
| FR-BOOK-02 | Xem khung giờ khả dụng | BR-13 | UC-10 | CW-06, SW-06 | `GET /spa/slots` SpaSlots.GetSlots | `SlotServiceTests` | 06.S, 12.S | **Đạt** |
| FR-BOOK-03 | Gửi yêu cầu đặt lịch hẹn spa | BR-01, BR-02, BR-13, BR-15, BR-18 | UC-10 | CW-06, SW-06 | `POST /appointments/spa` Appointments.CreateSpa | `SlotServiceTests` | 06.S, 12.S | **Đạt** |
| FR-BOOK-04 | Theo dõi trạng thái lịch hẹn | BR-16 | UC-11 | CW-08, CW-09 | `GET /appointments` Appointments.List<br>`GET /appointments/{id}` Appointments.GetById | `AppointmentQueryServiceTests`, `AppointmentQueryTranslationTests` | 06.C | **Đạt** |
| FR-BOOK-05 | Xem lịch sử sử dụng dịch vụ | BR-16 | UC-11 | CW-11 | `GET /appointments` Appointments.List | `AppointmentQueryServiceTests` | 06.C | **Đạt** |
| FR-BOOK-06 | Theo dõi số lần vắng mặt và khóa quyền tự đặt lịch trực tuyến | BR-15 | UC-21 | MW-09 | `POST /internal/jobs/run` Jobs.Run | `AutoCancelServiceTests` | 10.3, 10.5, 10.6 | **Đạt**. Khóa tự động khi chạy tác vụ hủy vắng mặt; MW-09 hiển thị khách bị khóa. |
| FR-BOOK-07 | Quản lý gỡ khóa quyền tự đặt lịch cho Khách hàng | BR-15, BR-28 | UC-22 | MW-09 | `GET /customers` Customers.Search<br>`POST /customers/{id}/unlock-booking` Customers.UnlockBooking | `AccountServiceUnlockBookingTests` | 10.7 | **Đạt** |

### 3.5 Xác nhận và phân công (R2 4.2.5; BP-05)

| FR | Yêu cầu | BR | UC | Màn hình | API (Controller.Action) | Unit test (xUnit) | Postman | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| FR-ASG-01 | Hệ thống đề xuất nhân viên spa phù hợp | BR-04, BR-10, BR-12, BR-13, BR-26, BR-27 | UC-12 | MW-04 | `GET /appointments/{id}/suggestions` Appointments.GetSuggestions | `SuggestStaffTests` | 06.S | **Đạt** |
| FR-ASG-02 | Quản lý xác nhận hoặc điều chỉnh nhân viên spa phụ trách | BR-04, BR-10, BR-18 | UC-12 | MW-04 | `POST /appointments/{id}/confirm` Appointments.Confirm | `SpaAppointmentAssignStaffTests`, `StaffOutOfShiftTests` | 06.S, 12.S | **Đạt** |
| FR-ASG-03 | Quản lý xác nhận lịch hẹn spa | BR-03, BR-26 | UC-12 | MW-04 | `POST /appointments/{id}/confirm` Appointments.Confirm | `AssignmentServiceConfirmSpaTests` | 06.S, 12.S | **Đạt** |
| FR-ASG-04 | Quản lý từ chối lịch hẹn spa khi cửa hàng không thể đáp ứng | BR-03 | UC-13 | MW-04 | `POST /appointments/{id}/reject` Appointments.Reject | `AppointmentRejectTests` | 06.S | **Đạt** |

### 3.6 Kiểm soát vòng đời (R2 4.2.6)

| FR | Yêu cầu | BR | UC | Màn hình | API (Controller.Action) | Unit test (xUnit) | Postman | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| FR-LFC-01 | Kiểm soát chuyển trạng thái lịch hẹn | BR-14, BR-26, BR-27 | – | – (hệ thống) | – | `AppointmentLifecycleTests` | 06, 07 | **Đạt**. Không có màn riêng; máy trạng thái ở Domain (`AppointmentLifecycle`), áp cho mọi endpoint đổi trạng thái. |
| FR-LFC-02 | Kiểm soát chuyển trạng thái thanh toán | BR-07, BR-11, BR-17, BR-22 | – | – (hệ thống) | – | `PaymentMarkPaidTests` | 07.R, 08.O | **Đạt**. Không có màn riêng; ghi nhận Paid qua quầy và webhook VNPAY. |

### 3.7 Đổi, hủy lịch hẹn (R2 4.2.7; BP-06)

| FR | Yêu cầu | BR | UC | Màn hình | API (Controller.Action) | Unit test (xUnit) | Postman | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| FR-CHG-01 | Khách hàng tự thay đổi hoặc hủy lịch hẹn trong thời hạn cho phép | BR-02, BR-08, BR-13, BR-14, BR-16, BR-21, BR-26 | UC-14 | CW-09, CW-10 | `PUT /appointments/{id}` Appointments.Update<br>`POST /appointments/{id}/cancel` Appointments.Cancel | `AppointmentCustomerChangeTests`, `AppointmentChangeServiceTests` | 06.C | **Đạt** |
| FR-CHG-02 | Khóa chức năng tự thay đổi, hủy sau mốc thời gian cho phép | BR-08 | UC-14 | CW-09 | `POST /appointments/{id}/cancel` Appointments.Cancel | `AppointmentCustomerChangeTests` | 06.C | **Đạt** |
| FR-CHG-03 | Quản lý xử lý thay đổi, hủy lịch hẹn khi cần can thiệp | BR-04, BR-08, BR-13, BR-14, BR-21, BR-24 | UC-15 | MW-03, MW-05 | `PUT /appointments/{id}` Appointments.Update<br>`POST /appointments/{id}/cancel` Appointments.Cancel | `AppointmentManagerChangeTests` | 06.C | **Đạt** |

### 3.8 Thực hiện dịch vụ (R2 4.2.8; BP-07)

| FR | Yêu cầu | BR | UC | Màn hình | API (Controller.Action) | Unit test (xUnit) | Postman | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| FR-EXE-01 | Xem danh sách lịch hẹn | BR-16 | UC-11 | SW-02 | `GET /appointments` Appointments.List | `AppointmentQueryServiceTests` | 07.P | **Đạt** |
| FR-EXE-02 | Lễ tân tiếp nhận thú cưng (lịch hẹn spa) | BR-05, BR-08 | UC-16 | SW-07 | `POST /appointments/{id}/check-in` Appointments.CheckIn | `CheckInServiceTests` | 07.R | **Đạt** |
| FR-EXE-03 | Nhân viên spa cập nhật tiến độ thực hiện dịch vụ | BR-05, BR-20, BR-23 | UC-18 | SW-11 | `POST /appointments/{id}/start` Appointments.Start<br>`PATCH /appointments/{id}/services/{serviceId}` Appointments.UpdateServiceProgress | `SpaProgressServiceTests`, `AppointmentServiceProgressTests` | 07.P | **Đạt** |
| FR-EXE-04 | Đánh dấu hoàn tất lịch hẹn spa | BR-06, BR-20 | UC-18 | SW-11 | `POST /appointments/{id}/complete` Appointments.Complete | `SpaProgressServiceTests`, `PhotoRulesTests` | 07.P | **Đạt** |
| FR-EXE-05 | Quản lý cập nhật trực tiếp trạng thái thực hiện | BR-05, BR-06, BR-20 | UC-20 | MW-05 | `POST /appointments/{id}/start` Appointments.Start<br>`POST /appointments/{id}/complete` Appointments.Complete | `SpaProgressServiceTests` | 07.P | **Đạt** |
| FR-EXE-06 | Nhân viên spa xem lịch sử công việc đã thực hiện | BR-16 | UC-11 | SW-12 | `GET /appointments` Appointments.List | `AppointmentQueryServiceTests` | 07.P | **Đạt** |
| FR-EXE-07 | Tự động hủy lịch hẹn do vắng mặt | BR-08 | UC-21 | – (hệ thống) | `POST /internal/jobs/run` Jobs.Run | `AutoCancelServiceTests` | 10.3, 10.6 | **Đạt**. Không có màn; `AutoCancelBackgroundService` (1 phút) và `POST /internal/jobs/run`. |
| FR-EXE-08 | Quản lý giám sát tiến độ thực hiện dịch vụ | – | UC-11 | MW-02, MW-03 | `GET /appointments` Appointments.List | `AppointmentQueryServiceTests` | 07.P | **Đạt** |
| FR-EXE-09 | Nhân viên spa ghi nhận ảnh minh chứng trước và sau chăm sóc | BR-16, BR-20 | UC-19 | CW-09, SW-11 | `POST /appointments/{id}/photos` AppointmentPhotos.Upload<br>`GET /appointments/{id}/photos` AppointmentPhotos.List | `AppointmentPhotoServiceTests`, `PhotoRulesTests` | 07.P | **Đạt** |
| FR-EXE-10 | Lễ tân ghi nhận cân nặng thực tế và hệ thống đối chiếu với hồ sơ | BR-05, BR-19, BR-21, BR-23 | UC-17 | SW-07, SW-09 | `POST /appointments/{id}/weight-check` Appointments.WeightCheck | `WeightCheckServiceTests`, `WeightComparisonServiceTests` | 07.R | **Đạt** |
| FR-EXE-11 | Xác nhận chi phí mới và xử lý khi khách hàng từ chối hoặc không phản hồi | BR-16, BR-23 | UC-30 | CW-09, SW-07 | `POST /appointments/{id}/cost-confirmation/respond` Appointments.RespondCostConfirmation<br>`POST /internal/jobs/run` Jobs.Run | `CostConfirmationServiceTests`, `CostConfirmationTests` | 07.R, 10.4 | **Đạt** |

### 3.9 Thanh toán (R2 4.2.9; BP-08)

| FR | Yêu cầu | BR | UC | Màn hình | API (Controller.Action) | Unit test (xUnit) | Postman | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| FR-PAY-01 | Xác định số tiền cần thanh toán | BR-11, BR-22, BR-23 | UC-23, UC-24 | SW-09 | – | `PaymentAmountServiceTests`, `PricingServiceTests` | 07.R | **Đạt**. Không có endpoint riêng; số tiền do backend tính khi xác nhận lịch, đối chiếu cân nặng, trả lưu trú. |
| FR-PAY-02 | Ghi nhận thanh toán tại quầy | BR-07, BR-09, BR-17 | UC-23 | SW-09, MW-10 | `POST /payments/{id}/counter` Payments.RecordCounter | `PaymentServiceTests`, `PaymentAmountVerificationTests` | 07.R | **Đạt** |
| FR-PAY-03 | Thanh toán trực tuyến | BR-07, BR-09, BR-16, BR-17 | UC-24 | CW-09 | `POST /payments/{id}/online` Payments.PayOnline<br>`GET /payments/ipn/vnpay` Payments.VnpayIpn<br>`POST /payments/ipn/momo` (chưa có) | `PaymentServiceTests`, `VnpayPaymentGatewayTests` | 08.O | **Một phần**. Chỉ nối VNPAY sandbox; chọn MoMo bị từ chối 400 `VALIDATION_ERROR`, chưa có webhook MoMo. |
| FR-PAY-04 | Theo dõi tình hình thanh toán | – | UC-25 | CW-09, SW-03, MW-05, MW-10 | `GET /appointments/{id}/payments` Payments.ListByAppointment<br>`GET /payments` Payments.List | `PaymentServiceTests` | 08.O | **Đạt** |

### 3.10 Nhân viên và ca làm (R2 4.2.10; BP-09; X-01)

| FR | Yêu cầu | BR | UC | Màn hình | API (Controller.Action) | Unit test (xUnit) | Postman | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| FR-STF-01 | Tạo tài khoản, hồ sơ nhân viên | – | UC-26 | MW-08 | `POST /staff` Staff.Create | – | 02 Staff | **Đạt** |
| FR-STF-02 | Cập nhật thông tin nhân viên | – | UC-26 | MW-08 | `GET /staff` Staff.List<br>`PUT /staff/{id}` Staff.Update | – | 02 Staff | **Đạt** |
| FR-STF-03 | Vô hiệu hóa tài khoản nhân viên | BR-14, BR-27 | UC-26 | MW-08 | `POST /staff/{id}/deactivate` Staff.Deactivate | `StaffServiceDeactivateTests` | 02 Staff, 06.C | **Đạt** |
| FR-STF-04 | Quản lý phân lịch làm việc (ca làm) cho nhân viên spa (bổ sung, X-01) | BR-04, BR-13, BR-27 | UC-35 | MW-12 | `GET /work-shifts` WorkShifts.List<br>`POST /work-shifts` WorkShifts.Create<br>`PUT /work-shifts/{id}` WorkShifts.Update<br>`DELETE /work-shifts/{id}` WorkShifts.Delete | – | 02 WorkShifts | **Một phần**. API `/work-shifts` xong; MW-12 là trang tạm, ca làm hiện nhập qua API/Postman hoặc dữ liệu mẫu. |

### 3.11 Thông báo (R2 4.2.11; BP-10)

| FR | Yêu cầu | BR | UC | Màn hình | API (Controller.Action) | Unit test (xUnit) | Postman | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| FR-NOT-01 | Thông báo xác nhận đã gửi yêu cầu đặt lịch | – | UC-34 | CW-12 | `GET /notifications` Notifications.List<br>`POST /notifications/{id}/read` Notifications.MarkRead | `AppointmentNotifierTests`, `AppointmentNotificationReaderTranslationTests` | 09.N | **Đạt** |
| FR-NOT-02 | Thông báo kết quả xác nhận lịch hẹn và phân công | BR-26 | UC-34 | CW-12, SW-13 | `GET /notifications` Notifications.List<br>`POST /notifications/{id}/read` Notifications.MarkRead | `AppointmentNotifierTests` | 09.N | **Đạt** |
| FR-NOT-03 | Thông báo thay đổi trạng thái thực hiện dịch vụ | BR-27 | UC-34 | CW-12 | `GET /notifications` Notifications.List<br>`POST /notifications/{id}/read` Notifications.MarkRead | `AppointmentNotifierTests` | 09.N | **Đạt** |
| FR-NOT-04 | Thông báo hủy lịch hẹn | – | UC-34 | CW-12, SW-13 | `GET /notifications` Notifications.List<br>`POST /notifications/{id}/read` Notifications.MarkRead | `AppointmentNotifierTests` | 09.N | **Đạt** |
| FR-NOT-05 | Thông báo trạng thái thanh toán | – | UC-34 | CW-12 | `GET /notifications` Notifications.List<br>`POST /notifications/{id}/read` Notifications.MarkRead | `AppointmentNotifierTests` | 09.N | **Đạt** |
| FR-NOT-06 | Thông báo yêu cầu xác nhận chi phí mới | BR-23 | UC-30, UC-34 | CW-12 | `GET /notifications` Notifications.List<br>`POST /notifications/{id}/read` Notifications.MarkRead | `AppointmentNotifierTests`, `CostConfirmationServiceTests` | 09.N | **Đạt** |

### 3.12 Chuồng, giá và lưu trú (R2 4.2.12–4.2.13; BP-11, BP-12)

| FR | Yêu cầu | BR | UC | Màn hình | API (Controller.Action) | Unit test (xUnit) | Postman | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| FR-HTL-01 | Thêm chuồng | BR-21 | UC-27 | MW-07 | `POST /cages` Cages.Create | `HotelCatalogServiceTests` | 05 | **Đạt** |
| FR-HTL-02 | Cập nhật, ngừng sử dụng chuồng | BR-21 | UC-27 | MW-07 | `PUT /cages/{id}` Cages.Update<br>`PATCH /cages/{id}/status` Cages.SetStatus | `HotelCatalogServiceTests` | 05 | **Đạt** |
| FR-HTL-03 | Thiết lập giá lưu trú, thức ăn và phí phạt trả muộn | BR-19, BR-22 | UC-27 | CW-03, MW-07 | `GET /hotel/pricing` HotelPricing.Get<br>`PUT /hotel/pricing` HotelPricing.Update | `HotelCatalogServiceTests`, `PricingServiceTests` | 05 | **Đạt** |
| FR-HTL-04 | Xem tình trạng còn chỗ và gửi yêu cầu đặt lưu trú | BR-01, BR-02, BR-15, BR-18, BR-21, BR-22, BR-23 | UC-28 | CW-07, SW-06 | `GET /hotel/availability` HotelBooking.GetAvailability<br>`POST /appointments/hotel` HotelBooking.Create | `HotelBookingServiceTests`, `HotelCapacityServiceTests` | 06.H, 12.H | **Đạt** |
| FR-HTL-05 | Quản lý gán chuồng và xác nhận lịch hẹn lưu trú | BR-03, BR-18, BR-21, BR-26 | UC-29 | MW-04 | `GET /appointments/{id}/suggestions` Appointments.GetSuggestions<br>`POST /appointments/{id}/confirm` Appointments.Confirm | `HotelAssignmentServiceTests`, `HotelAppointmentAssignCageTests`, `HotelAppointmentCageSuitabilityTests`, `HotelCapacityFindFreeCageTests` | 06.H, 12.H | **Đạt** |
| FR-HTL-06 | Quản lý từ chối lịch hẹn lưu trú khi cửa hàng không thể đáp ứng | BR-03 | UC-13 | MW-04 | `POST /appointments/{id}/reject` Appointments.Reject | `AppointmentRejectTests` | 06.H | **Đạt** |
| FR-HTL-07 | Lễ tân tiếp nhận thú cưng lưu trú | BR-05, BR-07, BR-08, BR-21, BR-23 | UC-31 | SW-07 | `POST /appointments/{id}/check-in` Appointments.CheckIn | `CheckInHotelServiceTests` | 07.R | **Đạt** |
| FR-HTL-08 | Xem tình trạng chuồng | BR-21 | UC-33 | SW-08, MW-07 | `GET /cages` Cages.List | `HotelCapacityServiceTests` | 05, 06.H | **Đạt** |
| FR-HTL-09 | Lễ tân trả thú cưng lưu trú | BR-05, BR-07, BR-22 | UC-32 | SW-10 | `POST /appointments/{id}/check-out` Appointments.CheckOut | `CheckOutServiceTests` | 07.R | **Đạt** |

### 3.13 Bổ sung theo SA: cấu hình hệ thống (X-09)

| FR | Yêu cầu | BR | UC | Màn hình | API (Controller.Action) | Unit test (xUnit) | Postman | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| FR-CFG-01 | Quản lý cấu hình tham số hệ thống (bổ sung, X-09) | BR-08, BR-15, BR-19, BR-20, BR-22, BR-23 | UC-36 | MW-13 | `GET /config` (chưa có)<br>`PUT /config` (chưa có) | – | 11 (chưa có endpoint) | **Chưa**. Chưa có `GET/PUT /config`; MW-13 là trang tạm. Tham số đọc từ bảng `SystemConfig` (khởi tạo bởi `DatabaseSeeder`). |

---

## 4. Ma trận ngược: BR → FR → kiểm thử

Mọi FR trong cột "FR liên quan" có dòng ở mục 3 với lớp unit test và folder Postman tương ứng. Cột cuối chỉ nêu báo cáo kiểm thử riêng cho BR đó (ngoài hồi quy chung).

| BR | Nội dung (rút gọn) | FR liên quan | Bằng chứng kiểm thử ngoài hồi quy chung |
| --- | --- | --- | --- |
| BR-01 | Lịch gắn khách có hồ sơ thú cưng; khách vãng lai do LT ghi nhận | FR-ACC-01, FR-ACC-04, FR-PET-01, FR-BOOK-03, FR-HTL-04 | Unit test + Postman-Regression-Report |
| BR-02 | Một thú cưng; spa ≥ 1 dịch vụ hợp loài | FR-PET-01, FR-BOOK-01, FR-BOOK-03, FR-CHG-01, FR-HTL-04 | Unit test + Postman-Regression-Report |
| BR-03 | Chỉ xác nhận khi đáp ứng được | FR-ASG-03, FR-ASG-04, FR-HTL-05, FR-HTL-06 | Unit test + Postman-Regression-Report |
| BR-04 | Không phân công trùng nhân viên spa | FR-ASG-01, FR-ASG-02, FR-CHG-03, FR-STF-04 | Concurrency-Test-Report (12.S) |
| BR-05 | Ai được cập nhật trạng thái thực hiện | FR-EXE-02, FR-EXE-03, FR-EXE-05, FR-EXE-10, FR-HTL-07, FR-HTL-09 | BusinessRule-Test-Report (TC-BR-05.1 → 05.5) |
| BR-06 | Hoàn tất khi mọi dịch vụ xong | FR-EXE-04, FR-EXE-05 | Unit test + Postman-Regression-Report |
| BR-07 | Thời điểm ghi nhận thanh toán | FR-LFC-02, FR-PAY-02, FR-PAY-03, FR-HTL-07, FR-HTL-09 | Unit test + Postman-Regression-Report |
| BR-08 | Hạn tự đổi/hủy; giữ chỗ 15 phút; hủy vắng mặt | FR-CHG-01, FR-CHG-02, FR-CHG-03, FR-EXE-02, FR-EXE-07, FR-HTL-07, FR-CFG-01 | Unit test + Postman-Regression-Report |
| BR-09 | Phương thức thanh toán; trực tuyến chỉ cho spa đã hoàn tất | FR-PAY-02, FR-PAY-03 | Unit test + Postman-Regression-Report |
| BR-10 | Khách không chọn nhân viên | FR-ASG-01, FR-ASG-02 | Unit test + Postman-Regression-Report |
| BR-11 | Giá theo loài và nhóm kích cỡ | FR-SVC-01, FR-SVC-02, FR-SVC-04, FR-BOOK-01, FR-LFC-02, FR-PAY-01 | Unit test + Postman-Regression-Report |
| BR-12 | Thời lượng theo loài và nhóm kích cỡ | FR-SVC-01, FR-SVC-02, FR-SVC-04, FR-ASG-01 | Unit test + Postman-Regression-Report |
| BR-13 | Mốc giờ còn chỗ | FR-BOOK-02, FR-BOOK-03, FR-ASG-01, FR-CHG-01, FR-CHG-03, FR-STF-04 | Concurrency-Test-Report (12.S) |
| BR-14 | Chuyển trạng thái đúng trình tự | FR-LFC-01, FR-CHG-01, FR-CHG-03, FR-STF-03 | Unit test + Postman-Regression-Report |
| BR-15 | Khóa tự đặt lịch khi vắng mặt quá 3 lần/30 ngày | FR-ACC-05, FR-ACC-07, FR-ACC-09, FR-BOOK-03, FR-BOOK-06, FR-BOOK-07, FR-HTL-04, FR-CFG-01 | Unit test + Postman-Regression-Report |
| BR-16 | Kiểm tra sở hữu/phạm vi dữ liệu | FR-ACC-03, FR-ACC-05, FR-ACC-06, FR-ACC-07, FR-PET-02, FR-PET-03, FR-BOOK-04, FR-BOOK-05, FR-CHG-01, FR-EXE-01, FR-EXE-06, FR-EXE-09, FR-EXE-11, FR-PAY-03 | BusinessRule-Test-Report (TC-BR-16.1 → 16.6) |
| BR-17 | Đủ tiền mới ghi nhận Đã thanh toán | FR-LFC-02, FR-PAY-02, FR-PAY-03 | Unit test + Postman-Regression-Report |
| BR-18 | Nhất quán khi đồng thời | FR-BOOK-03, FR-ASG-02, FR-HTL-04, FR-HTL-05 | Concurrency-Test-Report (12.S, 12.H) |
| BR-19 | Nhóm kích cỡ theo bảng mốc | FR-PET-01, FR-PET-02, FR-PET-04, FR-SVC-01, FR-SVC-02, FR-EXE-10, FR-HTL-03, FR-CFG-01 | Unit test + Postman-Regression-Report |
| BR-20 | Ảnh trước ≤ 7 ngày; cần ảnh sau | FR-EXE-03, FR-EXE-04, FR-EXE-05, FR-EXE-09, FR-CFG-01 | Unit test + Postman-Regression-Report |
| BR-21 | Chuồng theo đêm, không gán trùng | FR-CHG-01, FR-CHG-03, FR-EXE-10, FR-HTL-01, FR-HTL-02, FR-HTL-04, FR-HTL-05, FR-HTL-07, FR-HTL-08 | Concurrency-Test-Report (12.H) |
| BR-22 | Tiền lưu trú, phí trả muộn | FR-LFC-02, FR-PAY-01, FR-HTL-03, FR-HTL-04, FR-HTL-09, FR-CFG-01 | Unit test + Postman-Regression-Report |
| BR-23 | Đối chiếu cân nặng, chi phí mới | FR-EXE-03, FR-EXE-10, FR-EXE-11, FR-PAY-01, FR-NOT-06, FR-HTL-04, FR-HTL-07, FR-CFG-01 | Unit test + Postman-Regression-Report |
| BR-24 | Hoàn tiền xử lý ngoài hệ thống | FR-CHG-03 | Kiểm bằng review: không có trạng thái/endpoint hoàn tiền |
| BR-25 | Gỡ hồ sơ: xóa hẳn hoặc xóa mềm | FR-PET-03 | Unit test + Postman-Regression-Report |
| BR-26 | Khách đổi lịch → về Chờ xác nhận | FR-ASG-01, FR-ASG-03, FR-LFC-01, FR-CHG-01, FR-NOT-02, FR-HTL-05 | Unit test + Postman-Regression-Report |
| BR-27 | Vô hiệu hóa NVS → lịch về Chờ xác nhận | FR-ASG-01, FR-LFC-01, FR-STF-03, FR-NOT-03, FR-STF-04 | Unit test + Postman-Regression-Report |
| BR-28 | Trạng thái đăng nhập độc lập với quyền tự đặt lịch | FR-ACC-02, FR-ACC-05, FR-ACC-07, FR-ACC-08, FR-ACC-09, FR-BOOK-07 | Folder 13 và MW-TC-076 → 079. Cần kiểm tra thêm trường hợp khách bị cả hai khóa. |

---

## 5. Màn hình → đường dẫn → FR

Đường dẫn là thư mục dưới `app/(main)` hoặc `app/(auth)` của từng Web (`frontend/<web>/app`).

| Mã màn | Tên | Web | Đường dẫn | FR | Trạng thái |
| --- | --- | --- | --- | --- | --- |
| CW-01 | Đăng ký | customer-web | `/dang-ky` | FR-ACC-01 | Đạt |
| CW-02 | Đăng nhập | customer-web | `/dang-nhap` | FR-ACC-02 | Đạt |
| CW-03 | Trang chủ: danh mục dịch vụ, giá lưu trú | customer-web | `/` | FR-SVC-04, FR-HTL-03 | Đạt |
| CW-04 | Thú cưng của tôi | customer-web | `/thu-cung` | FR-PET-02, FR-PET-03 | Đạt |
| CW-05 | Tạo / sửa hồ sơ thú cưng | customer-web | `/thu-cung/them, /thu-cung/[petId]/sua` | FR-PET-01, FR-PET-02, FR-PET-04 | Đạt |
| CW-06 | Đặt lịch spa | customer-web | `/dat-lich/spa` | FR-BOOK-01, FR-BOOK-02, FR-BOOK-03 | Đạt |
| CW-07 | Đặt lịch lưu trú | customer-web | `/dat-lich/luu-tru` | FR-HTL-04 | Đạt |
| CW-08 | Lịch hẹn của tôi | customer-web | `/lich-hen` | FR-BOOK-04 | Đạt |
| CW-09 | Chi tiết lịch hẹn | customer-web | `/lich-hen/[appointmentId]` | FR-BOOK-04, FR-CHG-01, FR-CHG-02, FR-EXE-09, FR-EXE-11, FR-PAY-03, FR-PAY-04 | Đạt |
| CW-10 | Đổi lịch hẹn | customer-web | `/lich-hen/[appointmentId]/doi-lich` | FR-CHG-01 | Đạt |
| CW-11 | Lịch sử dịch vụ | customer-web | `/lich-su` | FR-BOOK-05 | Đạt |
| CW-12 | Thông báo | customer-web | `/thong-bao` | FR-NOT-01, FR-NOT-02, FR-NOT-03, FR-NOT-04, FR-NOT-05, FR-NOT-06 | Đạt |
| CW-13 | Hồ sơ cá nhân | customer-web | `/ho-so` | FR-ACC-03 | Đạt |
| SW-01 | Đăng nhập | staff-web | `/dang-nhap` | FR-ACC-02 | Đạt |
| SW-02 | Lịch hẹn | staff-web | `/lich-hen` | FR-EXE-01 | Đạt |
| SW-03 | Chi tiết lịch hẹn | staff-web | `/lich-hen/[appointmentId]` | FR-PET-02, FR-PAY-04 | Đạt |
| SW-04 | Khách hàng, khách vãng lai | staff-web | `/khach-hang` | FR-ACC-04 | Đạt |
| SW-05 | Hồ sơ thú cưng (lễ tân) | staff-web | `/khach-hang/[customerId]/thu-cung/them, …/[petId]` | FR-PET-01, FR-PET-02, FR-PET-04 | Đạt |
| SW-06 | Đặt lịch thay khách | staff-web | `/dat-lich` | FR-BOOK-01, FR-BOOK-02, FR-BOOK-03, FR-HTL-04 | Đạt |
| SW-07 | Tiếp nhận và đối chiếu cân nặng | staff-web | `/tiep-nhan` | FR-EXE-02, FR-EXE-10, FR-EXE-11, FR-HTL-07 | Đạt |
| SW-08 | Tình trạng chuồng | staff-web | `/chuong` | FR-HTL-08 | Đạt |
| SW-09 | Thanh toán tại quầy | staff-web | `/thanh-toan` | FR-EXE-10, FR-PAY-01, FR-PAY-02 | Đạt |
| SW-10 | Trả thú cưng lưu trú | staff-web | `/tra-thu-cung` | FR-HTL-09 | Đạt |
| SW-11 | Thực hiện dịch vụ | staff-web | `/lich-hen/[appointmentId]/thuc-hien` | FR-EXE-03, FR-EXE-04, FR-EXE-09 | Đạt |
| SW-12 | Lịch sử công việc | staff-web | `/lich-su-cong-viec` | FR-EXE-06 | Đạt |
| SW-13 | Thông báo (NVS) | staff-web | `/thong-bao` | FR-NOT-02, FR-NOT-04 | Đạt |
| SW-14 | Danh mục dịch vụ | staff-web | `/dich-vu` | FR-SVC-04 | Đạt |
| SW-15 | Hồ sơ cá nhân (nhân viên) | staff-web | `/ho-so` | FR-ACC-03 | **Chưa** – route khai báo trong `lib/routes.ts` nhưng chưa có `page.tsx` |
| MW-01 | Đăng nhập | manager-web | `/dang-nhap` | FR-ACC-02 | Đạt |
| MW-02 | Tổng quan, giám sát tiến độ | manager-web | `/` | FR-EXE-08 | Đạt |
| MW-03 | Danh sách lịch hẹn | manager-web | `/lich-hen` | FR-CHG-03, FR-EXE-08 | Đạt |
| MW-04 | Lịch hẹn chờ xác nhận | manager-web | `/cho-xac-nhan` | FR-ASG-01, FR-ASG-02, FR-ASG-03, FR-ASG-04, FR-HTL-05, FR-HTL-06 | Đạt |
| MW-05 | Chi tiết lịch hẹn | manager-web | `/lich-hen/[appointmentId]` | FR-CHG-03, FR-EXE-05, FR-PAY-04 | Đạt |
| MW-06 | Danh mục dịch vụ | manager-web | `/dich-vu` | FR-SVC-01, FR-SVC-02, FR-SVC-03, FR-SVC-04 | Đạt |
| MW-07 | Chuồng và giá lưu trú | manager-web | `/chuong-va-gia` | FR-HTL-01, FR-HTL-02, FR-HTL-03, FR-HTL-08 | Đạt |
| MW-08 | Nhân viên | manager-web | `/nhan-vien` | FR-STF-01, FR-STF-02, FR-STF-03 | Đạt |
| MW-09 (thiết kế nền), MW12 (CR-07) | Tra cứu khách hàng | manager-web | `/khach-hang` | FR-ACC-05, FR-ACC-06, FR-ACC-08, FR-ACC-09, FR-BOOK-06, FR-BOOK-07 | Xem mục 7 |
| MW13 (CR-07) | Chi tiết khách hàng | manager-web | `/khach-hang/[customerId]` | FR-ACC-07, FR-ACC-08, FR-ACC-09, FR-BOOK-07 | Xem mục 7 |
| MW-10 | Thanh toán | manager-web | `/thanh-toan` | FR-PAY-02, FR-PAY-04 | Đạt |
| MW-11 | Hồ sơ cá nhân (quản lý) | manager-web | `/ho-so` | FR-ACC-03 | **Trang tạm** – chỉ có tiêu đề |
| MW-12 | Lịch làm việc nhân viên spa | manager-web | `/lich-lam-viec` | FR-STF-04 | **Trang tạm** – chỉ có tiêu đề (API `/work-shifts` đã có) |
| MW-13 | Cấu hình hệ thống | manager-web | `/cau-hinh` | FR-CFG-01 | **Trang tạm** – chỉ có tiêu đề (chưa có API `/config`) |

---

## 6. Endpoint → Controller → vai trò → FR

63 route đối chiếu với mã nguồn. Mã FR theo SRS SE214. MW12 và MW13 của CR-07 khác MW-12 và MW-13 của thiết kế nền. Nhóm UC-01 của SRS được ghi là BP-01 mở rộng ở mục 3 để phân biệt với UC-01 đăng ký.

| # | Method | Đường dẫn (`/api/v1`) | Controller.Action | Vai trò (code) | FR (openapi `x-fr`) |
| --- | --- | --- | --- | --- | --- |
| 1 | GET | `/appointments` | Appointments.List | Đã đăng nhập | FR-BOOK-04, FR-BOOK-05, FR-EXE-01, FR-EXE-06, FR-EXE-08 |
| 2 | POST | `/appointments/hotel` | HotelBooking.Create | KH, LT | FR-HTL-04 |
| 3 | POST | `/appointments/spa` | Appointments.CreateSpa | KH, LT | FR-BOOK-03 |
| 4 | GET | `/appointments/{id}` | Appointments.GetById | Đã đăng nhập | FR-BOOK-04 |
| 5 | PUT | `/appointments/{id}` | Appointments.Update | KH, QL | FR-CHG-01, FR-CHG-03 |
| 6 | POST | `/appointments/{id}/cancel` | Appointments.Cancel | KH, QL | FR-CHG-01, FR-CHG-02, FR-CHG-03 |
| 7 | POST | `/appointments/{id}/check-in` | Appointments.CheckIn | LT, QL | FR-EXE-02, FR-HTL-07 |
| 8 | POST | `/appointments/{id}/check-out` | Appointments.CheckOut | LT, QL | FR-HTL-09 |
| 9 | POST | `/appointments/{id}/complete` | Appointments.Complete | NVS, QL | FR-EXE-04, FR-EXE-05 |
| 10 | POST | `/appointments/{id}/confirm` | Appointments.Confirm | QL | FR-ASG-02, FR-ASG-03, FR-HTL-05 |
| 11 | POST | `/appointments/{id}/cost-confirmation/respond` | Appointments.RespondCostConfirmation | KH, LT | FR-EXE-11 |
| 12 | GET | `/appointments/{id}/payments` | Payments.ListByAppointment | Đã đăng nhập | FR-PAY-04 |
| 13 | GET | `/appointments/{id}/photos` | AppointmentPhotos.List | KH, NVS, QL | FR-EXE-09 |
| 14 | POST | `/appointments/{id}/photos` | AppointmentPhotos.Upload | NVS | FR-EXE-09 |
| 15 | POST | `/appointments/{id}/reject` | Appointments.Reject | QL | FR-ASG-04, FR-HTL-06 |
| 16 | PATCH | `/appointments/{id}/services/{serviceId}` | Appointments.UpdateServiceProgress | NVS, QL | FR-EXE-03 |
| 17 | POST | `/appointments/{id}/start` | Appointments.Start | NVS, QL | FR-EXE-03, FR-EXE-05 |
| 18 | GET | `/appointments/{id}/suggestions` | Appointments.GetSuggestions | QL | FR-ASG-01, FR-HTL-05 |
| 19 | POST | `/appointments/{id}/weight-check` | Appointments.WeightCheck | LT, QL | FR-EXE-10 |
| 20 | POST | `/auth/login` | Auth.Login | Ẩn danh | FR-ACC-02, FR-ACC-08 |
| 21 | POST | `/auth/logout` | Auth.Logout | Đã đăng nhập | – |
| 22 | POST | `/auth/refresh` | Auth.Refresh | Ẩn danh | FR-ACC-02, FR-ACC-08 |
| 23 | POST | `/auth/register` | Auth.Register | Ẩn danh | FR-ACC-01 |
| 24 | POST | `/cages` | Cages.Create | QL | FR-HTL-01 |
| 25 | GET | `/cages` | Cages.List | LT, QL | FR-HTL-08 |
| 26 | PUT | `/cages/{id}` | Cages.Update | QL | FR-HTL-02 |
| 27 | PATCH | `/cages/{id}/status` | Cages.SetStatus | QL | FR-HTL-02 |
| 28 | GET | `/customers` | Customers.Search | LT, QL | FR-ACC-04, FR-ACC-05, FR-ACC-06, FR-BOOK-07 |
| 29 | POST | `/customers/walk-in` | Customers.CreateWalkIn | LT | FR-ACC-04 |
| 30 | POST | `/customers/{id}/unlock-booking` | Customers.UnlockBooking | QL | FR-BOOK-07 |
| 31 | GET | `/hotel/availability` | HotelBooking.GetAvailability | KH, LT, QL | FR-HTL-04 |
| 32 | GET | `/hotel/pricing` | HotelPricing.Get | KH, LT, QL | FR-HTL-03 |
| 33 | PUT | `/hotel/pricing` | HotelPricing.Update | QL | FR-HTL-03 |
| 34 | POST | `/internal/jobs/run` | Jobs.Run | Header `X-Job-Secret` | FR-BOOK-06, FR-EXE-07, FR-EXE-11 |
| 35 | GET | `/me` | Me.Get | Đã đăng nhập | FR-ACC-03 |
| 36 | PUT | `/me` | Me.Update | Đã đăng nhập | FR-ACC-03 |
| 37 | GET | `/notifications` | Notifications.List | KH, NVS | FR-NOT-01, FR-NOT-02, FR-NOT-03, FR-NOT-04, FR-NOT-05, FR-NOT-06 |
| 38 | POST | `/notifications/{id}/read` | Notifications.MarkRead | KH, NVS | FR-NOT-01, FR-NOT-02, FR-NOT-03, FR-NOT-04, FR-NOT-05, FR-NOT-06 |
| 39 | GET | `/payments` | Payments.List | QL | FR-PAY-04 |
| 40 | GET | `/payments/ipn/vnpay` | Payments.VnpayIpn | Chữ ký VNPAY | FR-PAY-03 |
| 41 | POST | `/payments/{id}/counter` | Payments.RecordCounter | LT, QL | FR-PAY-02 |
| 42 | POST | `/payments/{id}/online` | Payments.PayOnline | KH | FR-PAY-03 |
| 43 | POST | `/pets` | Pets.Create | KH, LT | FR-PET-01, FR-PET-04 |
| 44 | GET | `/pets` | Pets.List | KH, LT | FR-PET-02 |
| 45 | DELETE | `/pets/{id}` | Pets.Delete | KH | FR-PET-03 |
| 46 | GET | `/pets/{id}` | Pets.GetById | Đã đăng nhập | FR-PET-02 |
| 47 | PUT | `/pets/{id}` | Pets.Update | KH, LT | FR-PET-02, FR-PET-04 |
| 48 | POST | `/services` | Services.Create | QL | FR-SVC-01 |
| 49 | GET | `/services` | Services.List | Đã đăng nhập | FR-SVC-04 |
| 50 | PUT | `/services/{id}` | Services.Update | QL | FR-SVC-02 |
| 51 | PATCH | `/services/{id}/status` | Services.SetStatus | QL | FR-SVC-03 |
| 52 | GET | `/spa/slots` | SpaSlots.GetSlots | KH, LT | FR-BOOK-01, FR-BOOK-02 |
| 53 | POST | `/staff` | Staff.Create | QL | FR-STF-01 |
| 54 | GET | `/staff` | Staff.List | QL | FR-STF-02 |
| 55 | PUT | `/staff/{id}` | Staff.Update | QL | FR-STF-02 |
| 56 | POST | `/staff/{id}/deactivate` | Staff.Deactivate | QL | FR-STF-03 |
| 57 | POST | `/work-shifts` | WorkShifts.Create | QL | FR-STF-04 |
| 58 | GET | `/work-shifts` | WorkShifts.List | QL | FR-STF-04 |
| 59 | DELETE | `/work-shifts/{id}` | WorkShifts.Delete | QL | FR-STF-04 |
| 60 | PUT | `/work-shifts/{id}` | WorkShifts.Update | QL | FR-STF-04 |
| 61 | GET | `/customers/{id}` | Customers.GetById | QL | FR-ACC-07 |
| 62 | POST | `/customers/{id}/lock-account` | Customers.LockAccount | QL | FR-ACC-08, FR-ACC-02 |
| 63 | POST | `/customers/{id}/unlock-account` | Customers.UnlockAccount | QL | FR-ACC-09 |

Có trong `openapi.yaml` nhưng chưa có trong mã nguồn: `GET /config`, `PUT /config` (FR-CFG-01), `GET /health` (đề xuất), `POST /payments/ipn/momo` (FR-PAY-03). Xem mục 7.

---

## 7. Khoảng cách giữa thiết kế và hệ thống bàn giao

### Bản nền ngày 07/12/2026

Các mục dưới đây có trong tài liệu thiết kế nhưng chưa có trong mã nguồn tại commit `02fe540`. Không mục nào chặn hai luồng demo Spa và Lưu trú trên 3 Web.

| # | Hạng mục | Tài liệu thiết kế | Hiện trạng mã nguồn | Ảnh hưởng | Cách xử lý khi bàn giao |
| --- | --- | --- | --- | --- | --- |
| G-1 | Cấu hình tham số hệ thống (FR-CFG-01, UC-36, MW-13) | SA 7.2, `openapi.yaml` `GET/PUT /config` | Chưa có endpoint; MW-13 là trang tạm. Backend đọc tham số từ bảng `SystemConfig`, bảng được `DatabaseSeeder` khởi tạo với giá trị mặc định của Backend-Architecture 12.2. | Quản lý không đổi được tham số trên giao diện; muốn đổi phải sửa trực tiếp bảng `SystemConfig`. | Ghi nhận là phần mở rộng sau bàn giao. |
| G-2 | Thanh toán MoMo (FR-PAY-03, R-05) | BR-09, SA 7.1, `POST /payments/ipn/momo` | Chỉ có adapter `VnpayPaymentGateway`. Gọi `POST /payments/{id}/online` với `gateway = MoMo` trả 400 `VALIDATION_ERROR` "Hiện chỉ hỗ trợ thanh toán trực tuyến qua cổng VNPAY". Web Khách hàng vẫn hiện lựa chọn MoMo. | Khách chỉ thanh toán trực tuyến được qua VNPAY sandbox. | Thêm adapter MoMo hiện thực `IPaymentGateway` và endpoint webhook; không phải đổi Domain. |
| G-3 | Health check | Backend-Architecture 13, `GET /health` (`x-proposal`) | Chưa có. | Nền tảng triển khai không có điểm kiểm tra sức khỏe riêng. | Có thể dùng `POST /internal/jobs/run` (cron) để giữ dịch vụ thức như SA 3.2. |
| G-4 | Lịch làm việc nhân viên spa trên giao diện (FR-STF-04, UC-35, MW-12) | UI-Screens MW-12 | API `/work-shifts` đủ 4 thao tác, đã kiểm thử Postman (folder 02); MW-12 là trang tạm. Tổng quan MW-02 có đọc ca làm. | Quản lý chưa thêm/sửa ca trên Web; ca làm cho demo nhập bằng Postman hoặc `backend/scripts/seed-shifts-and-appointments.sql`. | Ghi nhận là phần mở rộng sau bàn giao. |
| G-5 | Hồ sơ cá nhân nhân viên và quản lý (FR-ACC-03, UC-03, SW-15, MW-11) | UI-Screens SW-15, MW-11 | `GET/PUT /me` đã có; CW-13 (khách hàng) đã làm. Web Nhân viên khai báo route `/ho-so` nhưng chưa có trang (404); MW-11 là trang tạm. | Nhân viên, quản lý chưa tự sửa họ tên/email trên Web. | Ghi nhận là phần mở rộng sau bàn giao. |
| G-6 | Kiểm thử tự động phía Web | Chiến lược kiểm thử của nhóm (`TestingStrategy.md` mục 5, chưa đưa vào repo): Vitest, MSW, Playwright | 3 Web chỉ có `lint` và `build`, chưa có bộ test tự động; kiểm thử Web làm thủ công theo kịch bản (ID 174 → 176). | Hồi quy giao diện phải chạy tay. | Ghi nhận là phần mở rộng sau bàn giao. |

---

### Đối chiếu CR-07 ngày 20/12/2026

| Ca thử | Khác biệt cần xử lý khi nghiệm thu |
| --- | --- |
| MW-TC-070 | FR-ACC-05 yêu cầu vắng mặt trong 30 ngày. `CustomerListItem` chưa có trường này. Chi tiết trả `noShowCountInWindow` và `noShowWindowDays`. |
| MW-TC-072 → 074 | `accountStatus` lọc Active, Locked hoặc NoAccount. Chưa có bộ lọc loại khách Registered độc lập để bao gồm cả Active và Locked trong một truy vấn. |
| MW-TC-075 | API chỉ trả 10 lịch gần nhất. Đối chiếu với yêu cầu lịch sử bằng khách có hơn 10 lịch. |
| MW-TC-071, 076 → 079 | Dùng `lock-account` với lý do hợp lệ và `unlock-account`. Kiểm tra 403 sai vai trò, 409 `CUSTOMER_NO_ACCOUNT` với khách vãng lai, 401 với JWT cũ khi bị khóa, giữ nguyên lịch và quyền tự đặt lịch. |

Folder `13. Khách hàng (QL)` có 45 request gồm cả tạo dữ liệu. Nhãn task 186, 187 trong collection là mã phát triển. Theo kế hoạch SE214, ID 195 là API và ID 199 là kiểm thử Postman. Chưa có biên bản chạy CR-07 kèm ngày, môi trường, người chạy và kết quả. Không tính các báo cáo hồi quy trước đó là bằng chứng cho 5 FR mới.

## 8. Cập nhật ma trận

- Khi thêm hoặc sửa endpoint: cập nhật `x-fr` trong `openapi.yaml` rồi cập nhật mục 3 và mục 6.
- Khi thêm màn hình: cập nhật dòng "Tham chiếu" của màn trong `UI-Screens.md` rồi cập nhật mục 3 và mục 5.
- Khi đóng một mục ở mục 7: đổi trạng thái FR ở mục 3 và số liệu ở mục 2.
- Đối chiếu nhanh endpoint giữa mã nguồn và `openapi.yaml`: liệt kê thuộc tính `[Http*]` trong `backend/src/PetSpa.Api/Controllers` và so với các khóa dưới `paths:` của `openapi.yaml` (cách đã làm khi lập tài liệu này).
