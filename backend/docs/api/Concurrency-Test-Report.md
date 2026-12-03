# Báo cáo kiểm thử xử lý đồng thời (ID 177, WBS 1.8.3.2.1, phần của Lợi)

- Ngày chạy: 03/12/2026
- Commit Backend khi chạy: `70e1893` (nhánh `develop`; HEAD nhánh kiểm thử: `c5a97e1`)
- Môi trường: Backend chạy local (`http://localhost:5116`), PostgreSQL thật (Supabase)
- Công cụ: Postman collection (`newman` CLI), folder `12. Concurrency (task 177)` (`12.S`, `12.H`), mỗi nhóm request đồng thời dùng `pm.sendRequest`
- Phạm vi: TC-BR-04, TC-BR-13, TC-BR-18, TC-BR-21 (ID 158). TC-BR-21.3, 21.4 không phải đồng thời, đã có ở folder 07.R.

## 1. Kết quả chạy Runner

| Folder | Lần chạy | Số request | Test đạt | Test lỗi |
|---|---|---|---|---|
| 12.S | 1 | 25 (33 gồm `pm.sendRequest`) | 55 | 0 |
| 12.S | 2 | 25 (33 gồm `pm.sendRequest`) | 55 | 0 |
| 12.S | 3 | 25 (33 gồm `pm.sendRequest`) | 55 | 0 |
| 12.H | 1 | 23 (31 gồm `pm.sendRequest`) | 47 | 0 |
| 12.H | 2 | 23 (31 gồm `pm.sendRequest`) | 47 | 0 |
| 12.H | 3 | 23 (31 gồm `pm.sendRequest`) | 47 | 0 |

## 2. Kết quả theo test case

| Test case | Request | Kết quả (Đạt/Lỗi) | Ghi chú |
|---|---|---|---|
| TC-BR-18.1 | 12.S.1.1, 12.S.1.5 | Đạt | 6 request đồng thời: `2 × 201` / `4 × 409 SLOT_FULL` (3/3 lần chạy) |
| TC-BR-13.1 | 12.S.1.2, 12.S.1.3 | Đạt | Khung `09:00` hiển thị `Full` cho cả dịch vụ 1 và dịch vụ 2 |
| TC-BR-13.2 | 12.S.1.4 | Đạt | Đặt tiếp vào khung đã kín trả `409 SLOT_FULL` |
| TC-BR-18.3, TC-BR-04.3 | 12.S.2.1 đến 12.S.2.3, 12.S.2.6 | Đạt | 2 request đồng thời: `1 × 200` / `1 × 409 STAFF_CONFLICT` (3/3 lần chạy) |
| TC-BR-04.1 | 12.S.2.4 | Đạt | Đề xuất cho lịch thua chỉ còn nhân viên B |
| TC-BR-04.2 | 12.S.2.5 | Đạt | Xác nhận lịch thua với nhân viên B trả `200 Confirmed` |
| TC-BR-18.2 | 12.H.1.1 đến 12.H.1.3 | Đạt | 6 request đồng thời: `2 × 201` / `4 × 409 NO_CAPACITY` (3/3 lần chạy) |
| TC-BR-18.4, TC-BR-21.2 | 12.H.2.1 đến 12.H.2.3 | Đạt | 2 request đồng thời: `1 × 200` / `1 × 409 CAGE_CONFLICT` (3/3 lần chạy) |
| TC-BR-21.1 | 12.H.2.4, 12.H.2.5 | Đạt | Gán chuồng B cho lịch thua trả `200 Confirmed`, `cageId` = chuồng B |

## 3. Lỗi phát hiện (chuyển ID 178)

Không phát hiện lỗi sau 3 lần chạy mỗi folder (`12.S`: 165/165 assertions đạt; `12.H`: 141/141 assertions đạt). Đã chạy dọn dữ liệu thử ở `12.S.3` và `12.H.3` (ngừng chuồng, khôi phục cấu hình giá/phí trả muộn, hủy 2 lịch lưu trú thử).

## 4. Kết luận

Cơ chế chống tranh chấp đồng thời của Backend (khóa theo ngày, khóa theo nhóm chuồng và ràng buộc loại trừ trên PostgreSQL) hoạt động chính xác và ổn định qua 6 lượt chạy (3 lượt `12.S` và 3 lượt `12.H`), đáp ứng đầy đủ yêu cầu BR-18 cùng các rule liên quan BR-04, BR-13, BR-21.
