# Báo cáo kết quả chạy hồi quy Postman (ID 172 – WBS 1.8.2.1.12)

- **Ngày chạy:** 30/11/2026
- **Mã commit Backend:** `e353c86`
- **Bộ kiểm thử (Collection):** Pet Spa Management API
- **Phương thức:** Postman Runner / Newman (Iterations 1, Delay 0).

---

## 1. Kết quả theo lượt chạy

| Lượt | Nhóm chức năng (Folder) | Cách chạy | Passed | Failed | Kết quả | Ghi chú |
|:---:|---|---|:---:|:---:|:---:|---|
| 1 | 01. Auth & Accounts | Runner | 27 | 0 | Đạt | Hoàn tất (Vương; 29/29 tính cả pre-request) |
| 2 | 02. Staff & WorkShifts | Runner | 20 | 0 | Đạt | Hoàn tất (Vương; đã sửa pre-request sinh `receptionistPhone`) |
| 3 | 03.0 → 03.3 (Pets) | Runner | 52 | 0 | Đạt | Hoàn tất |
| 4 | 03.4 Hồ sơ đã có lịch hẹn | Send + SQL | 4 | 0 | Đạt | Hoàn tất |
| 5 | 04. ServiceCatalog | Runner | 9 | 0 | Đạt | Hoàn tất (Khôi) |
| 6 | 05. Cage & Hotel Pricing | Runner | 10 | 0 | Đạt | Hoàn tất (Khôi) |
| 7 | 06.H.0 → 06.H.1 | Runner | 30 | 0 | Đạt | Hoàn tất (Khôi) |
| 8 | 06.H.2 Khách bị khóa đặt lịch (lưu trú) | SQL + Runner | 2 | 0 | Đạt | Hoàn tất (Khôi) |
| 9 | 06.H.3 → 06.H.5 | Runner | 20 | 0 | Đạt | Hoàn tất (Khôi) |
| 10 | 06.S.0 → 06.S.2 | Runner | 39 | 0 | Đạt | Hoàn tất |
| 11 | 06.S.3 Khách bị khóa đặt lịch (spa) | SQL + Runner | 2 | 0 | Đạt | Hoàn tất |
| 12 | 06.S.4 → 06.S.7 | Runner | 27 | 0 | Đạt | Hoàn tất |
| 13 | 06.C.0 → 06.C.2 | Runner | 41 | 0 | Đạt | Hoàn tất (Vương; đã sửa pricing Dog đủ 3 kích cỡ ở 06.C.0) |
| 14 | 06.C.3 Lịch sử đã hoàn tất | SQL + Runner | 3 | 0 | Đạt | Hoàn tất (Vương; đã chạy SQL) |
| 15 | 06.C.4 → 06.C.5 | Runner | 16 | 0 | Đạt | Hoàn tất (Vương) |
| 16 | 06.C.6 Quá hạn tự đổi/hủy | SQL + Runner | 3 | 0 | Đạt | Hoàn tất (Vương; đã chạy SQL) |
| 17 | 06.C.7 → 06.C.10 | Runner | 31 | 0 | Đạt | Hoàn tất (Vương) |
| 18 | 07.P.0 Chuẩn bị dữ liệu | Runner | 17 | 0 | Đạt | Hoàn tất |
| 19 | 07.P.1 Tạo lịch thử, đưa về Đã tiếp nhận | Send + SQL | 8 | 0 | Đạt | Hoàn tất |
| 20 | 07.P.2 Quyền thao tác tiến độ | Runner | 8 | 0 | Đạt | Hoàn tất |
| 21 | 07.P.3 Ảnh minh chứng | Send + SQL | 17 | 0 | Đạt | Hoàn tất |
| 22 | 07.P.4 → 07.P.8 | Runner | 39 | 0 | Đạt | Hoàn tất |
| 23 | 07.R.0 → 07.R.1 | Runner | 49 | 0 | Đạt | Hoàn tất (Khôi) |
| 24 | 07.R.2 Trước ngày hẹn | Runner + SQL | 3 | 0 | Đạt | Hoàn tất (Khôi; SQL-1 bỏ qua INSERT Payment trùng vì confirm đã tạo sẵn khoản Stay) |
| 25 | 07.R.3 → 07.R.4 | Runner | 33 | 0 | Đạt | Hoàn tất (Khôi) |
| 26 | 07.R.5 Thu tiền, tiếp nhận lưu trú | Runner + SQL | 35 | 0 | Đạt | Hoàn tất (Khôi) |
| 27 | 07.R.6 → 07.R.9 | Runner | 61 | 4 | Có lỗi thời điểm job | Khôi: 07.R.6 (14/0), 07.R.8 (15/0) đạt; 07.R.7 (19/2), 07.R.9 (13/2) đỏ 4 req do job tự động 1 phút xử lý trước |
| 28 | 10.0 → 10.2 | Runner | 31 | 0 | Đạt | Hoàn tất |
| 29 | 10.3 Vắng mặt 3 lần chưa khóa | SQL + Runner | 9 | 0 | Đạt | Hoàn tất |
| 30 | 10.4 Hết hạn xác nhận chi phí mới | SQL + Runner | 3 | 0 | Đạt | Hoàn tất |
| 31 | 10.5 Cửa sổ 30 ngày | SQL + Runner | 5 | 0 | Đạt | Hoàn tất |
| 32 | 10.6 Vắng mặt lần 4, khóa, giải phóng chuồng | SQL + Runner | 6 | 0 | Đạt | Hoàn tất |
| 33 | 10.7 → 10.8 | Runner | 15 | 0 | Đạt | Hoàn tất |
| 34 | 08. Payments, 09. Notifications | Runner | 86 | 0 | Đạt | Hoàn tất (Vương; 08.O: 57/57 kèm SQL-1, 09.N: 29/29) |
| – | 11. System Configurations | – | – | – | Bỏ qua | Chưa có kịch bản và endpoint /config |

- **Tiến độ hiện tại:** Đã hoàn thành 33/33 lượt (Lợi: 16 lượt – 282/282 đạt; Khôi: 10 lượt – 252/256 đạt, 4 failed do timing job tự động 1 phút ở lượt 27; Vương: 7 lượt – 141/141 đạt) + lượt 34 (Vương: `08`, `09` – 86/86 đạt). Tổng cộng: **761/765 requests đạt**, 4 failed do timing job nền.
- **Các lượt còn lại:** Đã hoàn tất toàn bộ các lượt được phân công cho cả 3 thành viên.

---

## 2. Danh sách lỗi (Test đỏ)

| # | Folder / Request | Kết quả mong đợi | Thực tế | Phân loại | Hướng xử lý |
|---|---|---|---|---|---|
| 1 | `07.R.7` / `GET /appointments/{id}` (cổng kiểm tra S6) & `POST /appointments/{id}/cost-confirmation/respond` (S6 quá hạn) | `pendingCostConfirmation` còn `Pending` với `expiresAt` ở quá khứ, respond trả `409 COST_CONFIRMATION_EXPIRED` | `pendingCostConfirmation` là `null`, respond trả `404 NOT_FOUND` (DB ghi nhận `CostConfirmation.Status = Expired`, `Appointment.CancelReason = CostNotConfirmed` do job nền 1 phút chạy trong lúc chạy `07.R.6`) | Tạm thời (timing job nền 1 phút) | Backend xử lý đúng nghiệp vụ; cần chạy `07.R.7` ngay sau SQL-2 hoặc tạm dừng job nền khi chạy tuần tự |
| 2 | `07.R.9` / `POST /appointments/{id}/cancel` (dọn dữ liệu S7 và H5) | Trả `200 OK` | Trả `409 INVALID_TRANSITION` (DB ghi nhận S7 và H5 đã chuyển `Cancelled` với `CancelReason = NoShow` do job nền 1 phút chạy sau SQL-1) | Tạm thời (timing job nền 1 phút) | Backend xử lý đúng nghiệp vụ; không ảnh hưởng dữ liệu vì S7, H5 đã được hủy |
| 3 | `02. Staff & WorkShifts / Staff / POST /staff – tạo lễ tân (201)` | 201 Created | 409 `DUPLICATE_CONTACT` do dùng lại `{{receptionistPhone}}` đã tạo ở Lượt 1 | Lỗi kịch bản – đã sửa | Thêm pre-request script sinh mới `receptionistPhone`, chạy lại Lượt 1 & 2 đạt 100% |
| 4 | `06.C.0 / POST /services – dịch vụ spa cắt tỉa 60 phút (201)` | 201 Created | 400 `VALIDATION_ERROR` do thiếu giá cho nhóm kích cỡ `Medium`, `Large` của loài `Dog` | Lỗi kịch bản – đã sửa | Bổ sung đủ `Small`, `Medium`, `Large` trong `pricing`, chạy lại `06.C.0 → 06.C.10` đạt 100% |

*(Phân loại lỗi: Lỗi Backend / Lỗi kịch bản test / Cần xác nhận).*

---

## 3. Kết luận

Toàn bộ các lượt kiểm thử hồi quy của nhóm (Lợi: 282/282 đạt; Khôi: 252/256 đạt; Vương: 227/227 đạt cho `01`, `02`, `06.C`, `08`, `09`; tổng 761/765 requests đạt) cho thấy Backend hoạt động đúng thiết kế và nghiệp vụ, không ghi nhận lỗi Backend. Hai lỗi kịch bản Postman ở `02. Staff & WorkShifts` và `06.C.0` đã được sửa và chạy lại đạt 100%; 4 request đỏ tại `07.R.7` và `07.R.9` phát sinh do tác vụ tự động chu kỳ 1 phút của Backend xử lý đúng nghiệp vụ trong lúc chờ giữa các folder.

## 4. Kiểm thử thanh toán bổ sung cho PR #106

Ngày 03/12/2026, Khôi chạy 3 request qua HTTP bằng Postman Runner trên môi trường `Pet Spa Local`. Cả 3 request đều đạt.

| Thư mục | Request | Kết quả |
|---|---|---|
| `07.R.7` | `GET /appointments/{id}/payments` sau khi khách đồng ý chi phí mới của H3 | HTTP `200`. Khoản `Stay` có số tiền 380.000 đồng theo giá Medium và vẫn ở trạng thái `Unpaid`. |
| `07.R.7` | `POST /payments/{id}/counter` với số tiền cũ 260.000 đồng của H3 | HTTP `409` với mã `AMOUNT_MISMATCH`. |
| `08.O.4` | `GET /payments/ipn/vnpay` với số tiền callback lớn hơn số tiền phải trả | HTTP `200`, `RspCode = "04"`, `Message = "Invalid amount"`. |

## 5. Chạy lại hồi quy sau sửa lỗi Backend (ID 178 – WBS 1.8.3.2.2)

- **Ngày chạy:** 04/12/2026
- **Mã commit Backend:** `4f7181f` (+ sửa lỗi `40P01` tại `AssignmentService.ConfirmSpaAsync` trong nhánh `feature/178-backend-bugfix-postman-regression`)
- **Bộ kiểm thử (Collection):** Pet Spa Management API
- **Phương thức:** Newman CLI (`newman 6.2.3`, Iterations 1, Delay 0), Environment `Pet Spa Local`.

### 5.1 Lợi

| Lượt (ID 172) | Nhóm chức năng (Folder) | Cách chạy | Passed | Failed | Kết quả | Ghi chú |
|:---:|---|---|:---:|:---:|:---:|---|
| 3 | 03.0 → 03.3 (Pets) | Runner | 112 | 1 | Có lỗi | `GET /pets?pageSize=100` thiếu 1 thú cưng mới tạo do tài khoản thử `0900000101` tích lũy >100 thú cưng từ các lần chạy trước (lần chạy đầu trước đó đạt 113/113) |
| 4 | 03.4 Hồ sơ đã có lịch hẹn | Send + SQL | 8 | 0 | Đạt | |
| 10 | 06.S.0 → 06.S.2 | Runner | 94 | 0 | Đạt | Chạy lại sau 429 |
| 11 | 06.S.3 Khách bị khóa đặt lịch (spa) | SQL + Runner | 4 | 0 | Đạt | |
| 12 | 06.S.4 → 06.S.7 | Runner | 54 | 0 | Đạt | |
| 18 | 07.P.0 Chuẩn bị dữ liệu | Runner | 36 | 0 | Đạt | |
| 19 | 07.P.1 Tạo lịch thử, đưa về Đã tiếp nhận | Send + SQL | 21 | 0 | Đạt | |
| 20 | 07.P.2 Quyền thao tác tiến độ | Runner | 20 | 0 | Đạt | |
| 21 | 07.P.3 Ảnh minh chứng | Send + SQL | 39 | 0 | Đạt | |
| 22 | 07.P.4 → 07.P.8 | Runner | 83 | 0 | Đạt | |
| 28 | 10.0 → 10.2 | Runner | 71 | 0 | Đạt | |
| 29 | 10.3 Vắng mặt 3 lần chưa khóa | SQL + Runner | 23 | 0 | Đạt | |
| 30 | 10.4 Hết hạn xác nhận chi phí mới | SQL + Runner | 9 | 0 | Đạt | |
| 31 | 10.5 Cửa sổ 30 ngày | SQL + Runner | 11 | 0 | Đạt | |
| 32 | 10.6 Vắng mặt lần 4, khóa, giải phóng chuồng | SQL + Runner | 13 | 0 | Đạt | |
| 33 | 10.7 → 10.8 | Runner | 27 | 0 | Đạt | |
| – | 12.S Spa đồng thời | Runner | 55 | 0 | Đạt | Folder của ID 177. Lần chạy trước phát hiện lỗi `500` (`40P01: deadlock detected` ở `ex_staff_busy`); đã sửa `AssignmentService.ConfirmSpaAsync` khóa `LockSpaDayAsync` trước `LockAppointmentAsync` và chạy lại đạt 55/55 |
| – | 12.H Lưu trú đồng thời | Runner | 47 | 0 | Đạt | Folder của ID 177 |

**Kết luận phần Lợi:** 17/18 lượt đạt (`Failed = 0`), tổng 727/728 test đạt. Phát hiện và đã sửa 1 lỗi Backend thuộc module phân công (`AssignmentService.ConfirmSpaAsync` thiếu `LockSpaDayAsync` trước `LockAppointmentAsync` gây deadlock `40P01` khi xác nhận đồng thời 2 lịch spa cho cùng 1 nhân viên; đã thêm unit test trong `AssignmentServiceConfirmSpaTests.cs`, `dotnet test` đạt 684/684 Domain + 32/32 Infrastructure, chạy lại `12.S` đạt 55/55). Lượt `03.0 → 03.3` còn 1 assertion đỏ do dữ liệu thú cưng tích lũy vượt `pageSize=100` trên tài khoản thử, không phải lỗi Backend.
