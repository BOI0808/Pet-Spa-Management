# Báo cáo kết quả kiểm thử business rule (ID 177 – WBS 1.8.3.2.1)

- **Ngày chạy:** 02/12/2026
- **Mã commit Backend:** `eaacc17`
- **Bộ kiểm thử:** `Pet-Spa-Management-API.postman_collection.json`
- **Nguồn test case:** ID 158 – RTM, kịch bản kiểm thử Business Rule (mã TC-BR-nn.m)
- **Phương thức:** Postman, chạy trên Backend cục bộ

---

## Phân quyền và quyền sở hữu dữ liệu (BR-05, BR-16) – Vương

### Cách thực hiện

- Phần lớn test case đã có sẵn request trong collection (do các task trước viết); chỉ bổ sung 5 điểm còn thiếu: 07.P.2 (2 request), 07.P.3 (1 request), 07.P.6 (1 request), 07.R.6 (đổi người gọi check-out H2 sang quản lý).
- Folder `07.P` và `07.R` được chạy lại ngày 02/12/2026 (có chứa request mới/đổi). Các folder còn lại lấy kết quả từ ID 172 vì Backend không đổi từ commit `e353c86`.

### Kết quả theo lượt chạy

| Lượt | Folder | Cách chạy | Passed | Failed | Kết quả | Ghi chú |
|---|---|---|---|---|---|---|
| 1 | 07.P.0 Chuẩn bị dữ liệu | Runner | 17 | 0 | Đạt | |
| 2 | 07.P.1 Tạo lịch thử, đưa về Đã tiếp nhận | Send + SQL | 8 | 0 | Đạt | |
| 3 | 07.P.2 Quyền thao tác tiến độ | Runner | 10 | 0 | Đạt | Bổ sung 2 request của khách hàng |
| 4 | 07.P.3 Ảnh minh chứng | Send + SQL | 18 | 0 | Đạt | Bổ sung 1 request của lễ tân |
| 5 | 07.P.4 → 07.P.8 | Runner | 40 | 0 | Đạt | 07.P.6 bổ sung 1 request của lễ tân |
| 6 | 07.R.0 → 07.R.1 | Runner | 49 | 0 | Đạt | |
| 7 | 07.R.2 Trước ngày hẹn | Runner + SQL | 3 | 0 | Đạt | SQL-1 bỏ qua INSERT Payment trùng vì confirm đã tạo sẵn khoản Stay |
| 8 | 07.R.3 → 07.R.4 | Runner | 33 | 0 | Đạt | |
| 9 | 07.R.5 Thu tiền, tiếp nhận lưu trú | Runner + SQL | 35 | 0 | Đạt | |
| 10 | 07.R.6 → 07.R.9 | Runner | 61 | 4 | Có lỗi thời điểm job | 07.R.6 (14/0), 07.R.8 (15/0) đạt; 07.R.7 (19/2) và 07.R.9 (13/2) đỏ 4 req do job tự động 1 phút xử lý trước (không thuộc BR-05/BR-16); 07.R.6 đổi người gọi check-out H2 sang quản lý |
| ID 172 · 1 | 01. Auth & Accounts | Runner | 27 | 0 | Đạt | Lấy từ Postman-Regression-Report.md |
| ID 172 · 3 | 03.0 → 03.3 (Pets) | Runner | 52 | 0 | Đạt | Lấy từ Postman-Regression-Report.md |
| ID 172 · 13 | 06.C.0 → 06.C.2 | Runner | 41 | 0 | Đạt | Lấy từ Postman-Regression-Report.md |
| ID 172 · 14 | 06.C.3 Lịch sử đã hoàn tất | SQL + Runner | 3 | 0 | Đạt | Lấy từ Postman-Regression-Report.md |
| ID 172 · 15 | 06.C.4 → 06.C.5 | Runner | 16 | 0 | Đạt | Lấy từ Postman-Regression-Report.md |
| ID 172 · 34 | 08. Payments, 09. Notifications | Runner | 86 | 0 | Đạt | Lấy từ Postman-Regression-Report.md |

### Kết quả theo test case

Cột "Request đối chiếu" ghi `folder · tên request _[nguồn kết quả]_`.

| Test case | Nội dung (ID 158) | Request đối chiếu | Kết quả | Ghi chú |
|---|---|---|---|---|
| TC-BR-05.1 | Lễ tân (hoặc quản lý) tiếp nhận thú cưng, ghi nhận cân nặng, trả thú cưng lưu trú → thực hiện được. | `07.R.3` · POST /appointments/{id}/check-in – LT tiếp nhận S1, 9 kg, kết quả OK (200) _[02/12]_<br>`07.R.3` · POST /appointments/{id}/check-in – QL tiếp nhận S4, 8 kg, giá giảm (200) _[02/12]_<br>`07.R.4` · POST /appointments/{id}/weight-check – LT đối chiếu H1, 9 kg, kết quả OK (200) _[02/12]_<br>`07.R.4` · POST /appointments/{id}/weight-check – QL đối chiếu H4, 8 kg, giá giảm, chuồng không còn phù hợp (200) _[02/12]_<br>`07.R.5` · POST /appointments/{id}/check-in – LT tiếp nhận H1 vào chuồng (200) → InStay _[02/12]_<br>`07.R.5` · POST /appointments/{id}/check-in – QL tiếp nhận H2 vào chuồng (200) → InStay _[02/12]_<br>`07.R.6` · POST /appointments/{id}/check-out – LT trả H1 đúng hạn, không phí (200) _[02/12]_<br>`07.R.6` · POST /appointments/{id}/check-out – QL trả H2 sau khi thu phí phạt (200) _[02/12]_ **(mới)** | Đạt | |
| TC-BR-05.2 | Nhân viên spa được phân công (hoặc quản lý) cập nhật thực hiện và hoàn tất lịch spa → thực hiện được. | `07.P.4` · POST /appointments/{id}/start – nhân viên A bắt đầu E1 (200) _[02/12]_<br>`07.P.4` · PATCH /appointments/{id}/services/{serviceId} – đánh dấu dịch vụ 1 xong kèm ghi chú (200) _[02/12]_<br>`07.P.4` · POST /appointments/{id}/complete – nhân viên A hoàn tất E1 (200) _[02/12]_<br>`07.P.5` · POST /appointments/{id}/start – quản lý bắt đầu E2 dù không được phân công (200) _[02/12]_<br>`07.P.5` · PATCH /appointments/{id}/services/{serviceId} – quản lý đánh dấu dịch vụ xong (200) _[02/12]_<br>`07.P.5` · POST /appointments/{id}/complete – quản lý hoàn tất E2 (200) _[02/12]_ | Đạt | |
| TC-BR-05.3 | Lễ tân cập nhật tiến độ thực hiện/hoàn tất lịch spa → bị chặn. | `07.P.2` · POST /appointments/{id}/start – lễ tân không có quyền (403) _[02/12]_<br>`07.P.2` · PATCH /appointments/{id}/services/{serviceId} – lễ tân không có quyền (403) _[02/12]_<br>`07.P.2` · POST /appointments/{id}/complete – lễ tân không có quyền (403) _[02/12]_ | Đạt | |
| TC-BR-05.4 | Nhân viên spa không được phân công, hoặc nhân viên spa thực hiện tiếp nhận, trả lưu trú → bị chặn. | `07.P.2` · POST /appointments/{id}/start – nhân viên spa B không được phân công (403) _[02/12]_<br>`07.P.2` · PATCH /appointments/{id}/services/{serviceId} – nhân viên spa B không được phân công (403) _[02/12]_<br>`07.P.2` · POST /appointments/{id}/complete – nhân viên spa B không được phân công (403) _[02/12]_<br>`07.R.3` · POST /appointments/{id}/check-in – nhân viên spa không có quyền (403) _[02/12]_<br>`07.R.4` · POST /appointments/{id}/weight-check – nhân viên spa không có quyền (403) _[02/12]_<br>`07.R.5` · POST /appointments/{id}/check-in – lưu trú NVA không có quyền (403) _[02/12]_<br>`07.R.6` · POST /appointments/{id}/check-out – NVA không có quyền (403) _[02/12]_ | Đạt | |
| TC-BR-05.5 | Khách hàng gọi các thao tác cập nhật trạng thái thực hiện → bị chặn. | `07.P.2` · POST /appointments/{id}/start – khách hàng không có quyền (403) _[02/12]_<br>`07.P.2` · PATCH /appointments/{id}/services/{serviceId} – khách hàng không có quyền (403) _[02/12]_ **(mới)**<br>`07.P.2` · POST /appointments/{id}/complete – khách hàng không có quyền (403) _[02/12]_ **(mới)**<br>`07.R.3` · POST /appointments/{id}/check-in – khách hàng không có quyền (403) _[02/12]_<br>`07.R.4` · POST /appointments/{id}/weight-check – khách hàng không có quyền (403) _[02/12]_<br>`07.R.5` · POST /appointments/{id}/check-in – lưu trú KH1 không có quyền (403) _[02/12]_<br>`07.R.6` · POST /appointments/{id}/check-out – KH1 không có quyền (403) _[02/12]_ | Đạt | |
| TC-BR-16.1 | Khách hàng xem/cập nhật tài khoản, hồ sơ thú cưng, lịch hẹn, lịch sử của khách khác (kể cả truy cập trực tiếp bằng id) → bị từ chối, không trả về thông tin. | `03.2` · GET /pets/{id} – khách xem hồ sơ của khách khác (403) _[ID 172]_<br>`03.2` · PUT /pets/{id} – khách sửa hồ sơ của khách khác (403) _[ID 172]_<br>`06.C.2` · GET /appointments/{id} – khách 2 xem lịch của khách 1 (403) _[ID 172]_<br>`06.C.3` · GET /appointments – khách 1 xem lịch sử của thú cưng khách khác (403) _[ID 172]_<br>`06.C.4` · PUT /appointments/{id} – khách 2 đổi lịch của khách 1 (403) _[ID 172]_<br>`06.C.5` · POST /appointments/{id}/cancel – khách 2 hủy lịch của khách 1 (403) _[ID 172]_<br>`01.Accounts` · PUT /me – khách hàng cập nhật thông tin (200) _[ID 172]_<br>`01.Accounts` · GET /me – lễ tân không bị ảnh hưởng (200) _[ID 172]_ | Đạt | |
| TC-BR-16.2 | Khách hàng xác nhận/từ chối chi phí mới, gỡ hồ sơ thú cưng, hoặc thanh toán trực tuyến cho lịch hẹn của người khác → bị từ chối. | `07.R.7` · POST /appointments/{id}/cost-confirmation/respond – KH2 phản hồi lịch của khách khác (403) _[02/12]_<br>`03.3` · DELETE /pets/{id} – khách gỡ hồ sơ của khách khác (403) _[ID 172]_<br>`08.O.3` · POST /payments/{id}/online – KH2 thanh toán khoản của KH1 (403) _[ID 172]_ | Đạt | |
| TC-BR-16.3 | Nhân viên spa xem lịch hẹn không phân công cho mình → bị từ chối; lịch sử công việc chỉ gồm lịch của chính mình. | `07.P.6` · GET /appointments/{id} – nhân viên B xem lịch của nhân viên A (403) _[02/12]_<br>`07.P.6` · GET /appointments – nhân viên A thấy lịch sử đã hoàn tất của mình, không thấy lịch của B (200) _[02/12]_<br>`07.P.6` · GET /appointments – nhân viên B chỉ thấy lịch của mình (200) _[02/12]_ | Đạt | |
| TC-BR-16.4 | Nhân viên spa xem hồ sơ thú cưng ngoài lịch hẹn được phân công, hoặc cập nhật hồ sơ → bị từ chối. | `03.2` · GET /pets/{id} – nhân viên spa xem hồ sơ chưa được phân công (403) _[ID 172]_<br>`03.2` · PUT /pets/{id} – nhân viên spa không được cập nhật hồ sơ (403) _[ID 172]_ | Đạt | |
| TC-BR-16.5 | Lễ tân xem lịch hẹn, hồ sơ khách và thú cưng toàn cửa hàng → được phép; cập nhật tiến độ thực hiện → bị từ chối. | `03.2` · GET /pets/{id} – lễ tân xem hồ sơ của khách (200) _[ID 172]_<br>`03.2` · GET /pets?customerId – lễ tân xem danh sách hồ sơ của khách (200) _[ID 172]_<br>`01.Accounts` · GET /customers – lễ tân tìm khách theo số điện thoại (200) _[ID 172]_<br>`07.R.3` · GET /appointments/{id} – S1 đã Received, ghi nhận 9 kg (200) _[02/12]_<br>`07.P.6` · GET /appointments – lễ tân thấy cả lịch của nhân viên A và B (200) _[02/12]_ **(mới)**<br>`07.P.2` · POST /appointments/{id}/start – lễ tân không có quyền (403) _[02/12]_<br>`07.P.2` · PATCH /appointments/{id}/services/{serviceId} – lễ tân không có quyền (403) _[02/12]_<br>`07.P.2` · POST /appointments/{id}/complete – lễ tân không có quyền (403) _[02/12]_ | Đạt | |
| TC-BR-16.6 | Ảnh minh chứng: chỉ khách sở hữu lịch hẹn xem được; tải lên bởi người không phải nhân viên spa phụ trách → bị từ chối. | `07.P.3` · GET /appointments/{id}/photos – nhân viên A xem ảnh lịch được phân công (200) _[02/12]_<br>`07.P.3` · GET /appointments/{id}/photos – khách 1 xem ảnh lịch của mình (200) _[02/12]_<br>`07.P.3` · GET /appointments/{id}/photos – quản lý xem ảnh (200) _[02/12]_<br>`07.P.3` · GET /appointments/{id}/photos – khách 2 xem ảnh lịch của khách 1 (403) _[02/12]_<br>`07.P.3` · GET /appointments/{id}/photos – nhân viên spa B không được phân công (403) _[02/12]_<br>`07.P.3` · GET /appointments/{id}/photos – lễ tân không có quyền (403) _[02/12]_<br>`07.P.3` · POST /appointments/{id}/photos – quản lý không có quyền tải (403) _[02/12]_<br>`07.P.3` · POST /appointments/{id}/photos – khách hàng không có quyền tải (403) _[02/12]_<br>`07.P.3` · POST /appointments/{id}/photos – nhân viên spa B không được phân công (403) _[02/12]_<br>`07.P.3` · POST /appointments/{id}/photos – lễ tân không có quyền tải (403) _[02/12]_ **(mới)** | Đạt | |
| BR-16 (thông tin thanh toán) | Ngoài danh sách TC của ID 158: BR-16 nêu cả thông tin thanh toán; xem khoản thanh toán của lịch hẹn ngoài phạm vi → bị từ chối. | `07.R.5` · GET /appointments/{id}/payments – KH2 xem lịch của khách khác (403) _[02/12]_<br>`07.R.5` · GET /appointments/{id}/payments – NVA xem lịch lưu trú (403) _[02/12]_<br>`07.R.8` · GET /appointments/{id}/payments – KH2 xem lịch của khách khác (403) _[02/12]_<br>`07.R.8` · GET /appointments/{id}/payments – NVB không được phân công (403) _[02/12]_ | Đạt | |

### Lỗi phát hiện

Không ghi nhận lỗi Backend.

### Kết luận

Đã đối chiếu 11/11 test case của ID 158 thuộc BR-05 và BR-16: 11 Đạt, 0 Không đạt.
