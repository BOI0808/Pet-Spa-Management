# Hệ thống quản lý spa thú cưng (Pet Spa Management)

Hệ thống quản lý một cửa hàng spa thú cưng: đặt lịch spa và lưu trú, xác nhận và phân công nhân viên spa, tiếp nhận và đối chiếu cân nặng, thực hiện dịch vụ kèm ảnh minh chứng, thanh toán tại quầy và trực tuyến (VNPAY sandbox), thông báo trên web.

Gồm một backend ASP.NET Core Web API (Clean Architecture) và 3 Web Next.js: Web Khách hàng, Web Nhân viên (lễ tân, nhân viên spa), Web Quản lý. Web chỉ giao tiếp với backend qua REST API; CSDL là Supabase PostgreSQL.

---

## 1. Tài liệu kỹ thuật bàn giao

Cập nhật CR-07 ngày 20/12/2026, đối chiếu mã nguồn `main` tại `934d5bd`. Phần ghi nhận bàn giao ngày 07/12 trong từng tài liệu dùng mốc `02fe540`.

| Tài liệu | Đường dẫn | Nội dung |
| --- | --- | --- |
| Requirements | [`backend/docs/requirements/Requirements_Business_Analysis_v2.md`](backend/docs/requirements/Requirements_Business_Analysis_v2.md) | Nghiệp vụ, 28 BR, 66 FR, yêu cầu phi chức năng, bảo mật, rủi ro. Phần 8: trạng thái yêu cầu khi bàn giao. |
| Use Case | [`backend/docs/requirements/Usecase.md`](backend/docs/requirements/Usecase.md) | 36 use case nền và luồng quản lý khách hàng theo CR-07, actor, luồng cơ bản và ngoại lệ. |
| SDS (System Analysis & UI Design v1.3) | [`backend/docs/requirements/System_Analysis_UI_Design_v1.3.md`](backend/docs/requirements/System_Analysis_UI_Design_v1.3.md) | Thiết kế kiến trúc, dữ liệu, API, lớp, tuần tự, trạng thái, giao diện, cấu hình. Phần VIII ghi nhận bàn giao, phần IX bổ sung CR-07. |
| Technical Architecture | [`backend/docs/architecture/Backend-Architecture.md`](backend/docs/architecture/Backend-Architecture.md) | Tầng, port/adapter, quy tắc nghiệp vụ theo tầng, bảo mật, đồng thời, tác vụ nền, tích hợp, triển khai. Mục 15 ghi nhận bàn giao, mục 16 bổ sung CR-07. |
| Quy ước backend | [`backend/docs/architecture/Backend-Conventions.md`](backend/docs/architecture/Backend-Conventions.md) | Quy ước mã nguồn, lỗi, giao dịch, kiểm thử. |
| Thiết kế CSDL | [`backend/docs/database/DatabaseDesign.md`](backend/docs/database/DatabaseDesign.md) | Bảng, ràng buộc, chỉ mục. |
| Phân quyền | [`backend/docs/security/Authorization.md`](backend/docs/security/Authorization.md) | Ma trận vai trò, sở hữu dữ liệu theo endpoint. |
| Tài liệu API | [`backend/docs/api/openapi.yaml`](backend/docs/api/openapi.yaml), [`backend/docs/api/API-Notes.md`](backend/docs/api/API-Notes.md) | OpenAPI 3.0.3 (bản 1.2.0, 67 operation, 63 route đã có trong controller); quy ước, quy tắc theo luồng, mã lỗi. Swagger UI chạy kèm backend ở môi trường Development. |
| Kiểm thử API | [`backend/docs/api`](backend/docs/api) | Bộ Postman `Pet-Spa-Management-API.postman_collection.json` và báo cáo: hồi quy, business rule, xử lý đồng thời. |
| Ma trận truy vết | [`backend/docs/requirements/Traceability-Matrix.md`](backend/docs/requirements/Traceability-Matrix.md) | FR → BR → UC → màn hình → API → controller → kiểm thử; BR → FR; màn hình → đường dẫn; endpoint → vai trò; các điểm thiết kế chưa hiện thực. |
| Thiết kế 3 Web | [`frontend/docs/design`](frontend/docs/design) | Design System, Frontend Architecture, Frontend Conventions, UI-Screens (từng màn CW/SW/MW), User-Flows, wireframes. |
| UI demo | [`frontend/docs/SE358_PetSpa_UI_Demo.html`](frontend/docs/SE358_PetSpa_UI_Demo.html) | Bản giao diện nhóm đã chốt cho cả 3 Web. |

### Hiện trạng tóm tắt

- Tại mốc 07/12, 59/61 FR nền đã hiện thực. FR-ACC-03 và FR-PAY-03 còn một phần.
- CR-07 bổ sung FR-ACC-05 đến FR-ACC-09 và BR-28. Cần đối chiếu số lần vắng mặt trên danh sách, bộ lọc khách có tài khoản và giới hạn 10 lịch ở chi tiết. Folder Postman 13 có ca thử, chưa có báo cáo chạy CR-07.
- Chưa hiện thực: cấu hình tham số trên giao diện (`GET/PUT /config`, MW-13), cổng MoMo, `GET /health`, màn lịch làm việc MW-12 (API đã có), màn hồ sơ cá nhân SW-15 và MW-11 (API đã có).
- Chi tiết: Traceability-Matrix mục 7.

---

## 2. Cấu trúc repo

```
backend/
  PetSpa.sln, global.json (.NET SDK 9.0.305), Dockerfile, .env.example
  src/PetSpa.Domain           thực thể, máy trạng thái, domain service
  src/PetSpa.Application      Application Services, port
  src/PetSpa.Infrastructure   EF Core/PostgreSQL, Identity + JWT, Supabase Storage, VNPAY, tác vụ nền
  src/PetSpa.Api              controller, DTO, validator, middleware, Program.cs
  tests/                      PetSpa.Domain.UnitTests, PetSpa.Infrastructure.UnitTests (xUnit)
  scripts/                    script SQL dữ liệu mẫu ca làm và lịch hẹn
  docs/                       tài liệu (mục 1)
frontend/
  customer-web/               Web Khách hàng (CW-01 → CW-13)
  staff-web/                  Web Nhân viên (SW-01 → SW-15)
  manager-web/                Web Quản lý (MW-01 → MW-13)
  docs/                       thiết kế giao diện, UI demo
```

---

## 3. Chạy trên máy

### 3.1 Backend

Yêu cầu: .NET SDK 9, một CSDL PostgreSQL có extension `btree_gist` và `unaccent` (Supabase đã có sẵn).

1. Đặt biến môi trường theo `backend/.env.example` (backend không tự đọc tệp `.env`; chạy local thì đặt trong biến môi trường của máy hoặc `launchSettings.json`, không đặt secret trong tệp được commit). Tối thiểu: `ConnectionStrings__Default`, `Jwt__SigningKey`, `Cors__AllowedOrigins`; lần đầu thêm `Seed__ManagerUserName`, `Seed__ManagerPassword` để tạo tài khoản Quản lý.
2. Tạo bảng bằng migration EF Core (backend không tự chạy migration khi khởi động):

   ```bash
   cd backend
   dotnet tool install --global dotnet-ef   # nếu chưa có
   dotnet ef database update --project src/PetSpa.Infrastructure --startup-project src/PetSpa.Api
   ```

3. Chạy backend:

   ```bash
   dotnet run --project src/PetSpa.Api      # http://localhost:5116, Swagger: /swagger
   ```

   Khi khởi động, backend khởi tạo bảng mốc kích cỡ, ngưỡng dung sai, tham số `SystemConfig` (nếu còn trống) và tài khoản Quản lý từ `Seed__*`.

4. Chạy unit test: `dotnet test` trong thư mục `backend`.

Đóng gói Docker: `docker build -t petspa-api backend` (container chạy ở cổng 10000).

### 3.2 Ba Web

Yêu cầu: Node.js 20 trở lên. Mỗi Web chạy độc lập:

```bash
cd frontend/manager-web          # hoặc staff-web, customer-web
npm install
cp .env.example .env.local       # điền NEXT_PUBLIC_API_BASE_URL = địa chỉ backend
npm run dev -- -p 3000           # quản lý 3000, nhân viên 3001, khách hàng 3002
```

Cổng gợi ý khớp giá trị mặc định của `Cors__AllowedOrigins` và `Payment__Vnpay__ReturnUrl` trong `backend/.env.example`. Kiểm tra trước khi mở PR: `npm run lint`, `npx tsc --noEmit`, `npm run build` (DoD mục B).

---

## 4. Quy trình làm việc

Nhánh, commit, PR và Definition of Done theo `Definition_of_Done_SE358` của nhóm: nhánh `feature/<ID>-<mô-tả>` từ `develop`, commit `<loại>(<ID>): <nội dung>`, PR vào `develop` có ít nhất 1 Approve.
