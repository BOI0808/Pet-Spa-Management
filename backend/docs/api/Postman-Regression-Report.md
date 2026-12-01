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
| 5 | 04. ServiceCatalog | Runner | | | Đang chờ | Chờ thực hiện |
| 6 | 05. Cage & Hotel Pricing | Runner | | | Đang chờ | Chờ thực hiện |
| 7 | 06.H.0 → 06.H.1 | Runner | | | Đang chờ | Chờ thực hiện |
| 8 | 06.H.2 Khách bị khóa đặt lịch (lưu trú) | SQL + Runner | | | Đang chờ | Chờ thực hiện |
| 9 | 06.H.3 → 06.H.5 | Runner | | | Đang chờ | Chờ thực hiện |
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
| 23 | 07.R.0 → 07.R.1 | Runner | | | Đang chờ | Chờ thực hiện |
| 24 | 07.R.2 Trước ngày hẹn | Runner + SQL | | | Đang chờ | Chờ thực hiện |
| 25 | 07.R.3 → 07.R.4 | Runner | | | Đang chờ | Chờ thực hiện |
| 26 | 07.R.5 Thu tiền, tiếp nhận lưu trú | Runner + SQL | | | Đang chờ | Chờ thực hiện |
| 27 | 07.R.6 → 07.R.9 | Runner | | | Đang chờ | Chờ thực hiện |
| 28 | 10.0 → 10.2 | Runner | 31 | 0 | Đạt | Hoàn tất |
| 29 | 10.3 Vắng mặt 3 lần chưa khóa | SQL + Runner | 9 | 0 | Đạt | Hoàn tất |
| 30 | 10.4 Hết hạn xác nhận chi phí mới | SQL + Runner | 3 | 0 | Đạt | Hoàn tất |
| 31 | 10.5 Cửa sổ 30 ngày | SQL + Runner | 5 | 0 | Đạt | Hoàn tất |
| 32 | 10.6 Vắng mặt lần 4, khóa, giải phóng chuồng | SQL + Runner | 6 | 0 | Đạt | Hoàn tất |
| 33 | 10.7 → 10.8 | Runner | 15 | 0 | Đạt | Hoàn tất |
| 34 | 08. Payments, 09. Notifications | Runner | 86 | 0 | Đạt | Hoàn tất (Vương; 08.O: 57/57 kèm SQL-1, 09.N: 29/29) |
| – | 11. System Configurations | – | – | – | Bỏ qua | Chưa có kịch bản và endpoint /config |

- **Tiến độ hiện tại:** Đã hoàn thành 19/33 lượt (423/423 requests đạt) + lượt 34 (86/86 requests đạt); tổng 509/509 requests đạt, 0 failed.
- **Các lượt còn lại:** Chờ Khôi chạy các lượt 04, 05, 06.H, 07.R để hoàn thiện báo cáo tổng.

---

## 2. Danh sách lỗi (Test đỏ)

| # | Folder / Request | Kết quả mong đợi | Thực tế | Phân loại | Hướng xử lý |
|---|---|---|---|---|---|
| 1 | `02. Staff & WorkShifts / Staff / POST /staff – tạo lễ tân (201)` | 201 Created | 409 `DUPLICATE_CONTACT` do dùng lại `{{receptionistPhone}}` đã tạo ở Lượt 1 | Lỗi kịch bản – đã sửa | Thêm pre-request script sinh mới `receptionistPhone`, chạy lại Lượt 1 & 2 đạt 100% |
| 2 | `06.C.0 / POST /services – dịch vụ spa cắt tỉa 60 phút (201)` | 201 Created | 400 `VALIDATION_ERROR` do thiếu giá cho nhóm kích cỡ `Medium`, `Large` của loài `Dog` | Lỗi kịch bản – đã sửa | Bổ sung đủ `Small`, `Medium`, `Large` trong `pricing`, chạy lại `06.C.0 → 06.C.10` đạt 100% |

*(Phân loại lỗi: Lỗi Backend / Lỗi kịch bản test / Cần xác nhận).*

---

## 3. Kết luận

Các phần việc đã thực hiện (282 requests kiểm thử cho các chức năng Hồ sơ thú cưng, Đặt lịch Spa, Tiến độ & Ảnh minh chứng, Tác vụ tự động) đều chạy thành công 100%, phản hồi đúng thiết kế và nghiệp vụ. Hệ thống hoạt động ổn định, không có lỗi Backend hay lỗi kịch bản kiểm thử.
