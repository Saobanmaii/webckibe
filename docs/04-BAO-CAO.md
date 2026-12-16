# Bố cục báo cáo – Đề 18: Website quản lý dịch vụ giặt là và đặt lịch nhận trả đồ

> File này là **khung + nội dung gợi ý** để chép sang Word. Tham khảo cấu trúc báo cáo mẫu RacoDesk (nhóm 19) nhưng viết theo đúng dự án của mình.
> Số liệu, tên file, tên hàm trong file này là **thật** (lấy từ code và DB ngày 16/12/2026) – trước khi nộp nhớ chạy lại và cập nhật nếu có thay đổi.

---

## 0. Yêu cầu của thầy (bắt buộc phải có) → nằm ở đâu trong báo cáo

| Yêu cầu trong đề (phần I) | Đặt ở | Ghi chú |
|---|---|---|
| File PDF **20–25 trang**, soạn bằng **Word**, xuất PDF | Toàn bộ | Nộp trước buổi thi qua lớp trưởng |
| Ghi rõ **tên đề** | Bìa | "Đề 18. Xây dựng website quản lý dịch vụ giặt là và đặt lịch nhận trả đồ" |
| **Họ tên + MSSV** các thành viên | Bìa | Bảng 3 dòng |
| **Phân công công việc** | Trang "Bảng phân công" (trước Chương 1) | Có cột % đóng góp |
| **Thiết kế hệ thống** | Chương 3 | Kiến trúc, ERD, API, giao diện |
| **Kỹ thuật áp dụng** | Chương 4 | |
| **Triển khai thực hiện** | Chương 5 | Cách chạy + **các bài toán chính** (phần ăn điểm) |
| **Kết quả thực hiện** | Chương 6 | Ảnh chụp web đang chạy |
| **Kết quả kiểm thử các chức năng chính** | Chương 7 | Bảng test case + kết quả thật |

Các yêu cầu kỹ thuật chung của đề phải **thể hiện rõ trong báo cáo** (thầy hay dò):

| Yêu cầu kỹ thuật | Chứng minh ở mục |
|---|---|
| Đăng ký / đăng nhập / đăng xuất; sau đăng xuất phải đăng nhập lại | 5.2.4, TC02 |
| Mật khẩu **băm** trước khi lưu | 2.2, 4 (BCrypt), Bảng 3.1 |
| Duy trì đăng nhập bằng **token** | 3.1, 5.2.4 |
| ≥ 2 vai trò; **tự đăng ký = người dùng thường** | 1.4, R2, TC01 |
| Server kiểm tra **quyền thao tác** và **quyền xem dữ liệu cá nhân** | 5.2.5, TC10, TC11 |
| RESTful API, **kiểm tra dữ liệu đầu vào**, báo **rõ nguyên nhân** | 3.4 (định dạng lỗi), 5.2.8 |
| Form có kiểm tra dữ liệu và **hiển thị lý do khi bị từ chối** | 5.2.8, Hình 6.x |

---

## Phân bổ số trang (mục tiêu ~23 trang)

| Phần | Trang |
|---|---|
| Bìa | 1 |
| Mục lục + Danh mục hình + Danh mục bảng | 2 |
| Bảng phân công công việc | 1 |
| Chương 1. Giới thiệu | 1 |
| Chương 2. Phân tích yêu cầu | 2–3 |
| Chương 3. Thiết kế hệ thống | 4–5 |
| Chương 4. Kỹ thuật áp dụng | 1–2 |
| Chương 5. Triển khai thực hiện | 6–7 |
| Chương 6. Kết quả thực hiện | 3–4 |
| Chương 7. Kết quả kiểm thử | 2 |

**Định dạng Word gợi ý:** Times New Roman 13, giãn dòng 1.5, lề trái 3 cm – phải 2 cm – trên/dưới 2 cm; dùng **Heading 1/2/3** để Word tự làm mục lục; chèn chú thích bằng *References → Insert Caption* ("Hình 3.1", "Bảng 3.1") để tự làm danh mục hình/bảng; đánh số trang; code dùng font Consolas 10 trong khung xám; cuối cùng *File → Save As → PDF*.

---

## BÌA

- Tên trường / khoa
- BÁO CÁO BÀI TẬP LỚN – MÔN: LẬP TRÌNH WEB
- **ĐỀ 18. XÂY DỰNG WEBSITE QUẢN LÝ DỊCH VỤ GIẶT LÀ VÀ ĐẶT LỊCH NHẬN TRẢ ĐỒ** (tên sản phẩm: FreshFold)
- Giảng viên hướng dẫn: …
- Nhóm: … · Bảng thành viên: STT | Họ và tên | MSSV
- Hà Nội (…), 12/2026

## BẢNG PHÂN CÔNG CÔNG VIỆC

| STT | Họ tên | MSSV | Nhiệm vụ | % |
|---|---|---|---|---|
| 1 | … | … | **Back-end:** thiết kế CSDL, entity/repository; xác thực JWT + đăng xuất bằng token_version; phân quyền; nghiệp vụ đặt lịch – giữ chỗ khung, vòng đời đơn, thống kê; xử lý lỗi tập trung. **Front-end:** khung React (api.js, AuthContext, ProtectedRoute), các trang khách và nhân viên. **Kiểm thử** API + giao diện. | …% |
| 2 | … | … | **Thiết kế giao diện** (Claude Design – bộ FreshFold), bản điều chỉnh thiết kế cho khớp đề + API; **dữ liệu mẫu**; chụp ảnh kết quả; viết Chương 1, 2, 6. | …% |
| 3 | … | … | **Thiết kế giao diện** nhân viên; kiểm thử thủ công theo kịch bản; viết Chương 3, 7; tổng hợp, định dạng báo cáo. | …% |

> Sửa lại cho đúng thực tế nhóm. Thầy vấn đáp **từng người** → ai viết/nhận phần nào phải hiểu phần đó.

---

## CHƯƠNG 1. GIỚI THIỆU (1 trang)

**1.1. Bài toán** – Cửa hàng giặt là muốn khách đặt lịch online để nhân viên đến nhận đồ tận nhà theo khung giờ, theo dõi tiến độ xử lý; nhân viên quản lý bảng giá, khung giờ, đơn và xem doanh thu. Các tình huống dễ sai khi làm tay / làm hệ thống ẩu:
- Nhiều khách cùng đặt **chỗ cuối cùng** của một khung → nhận quá số đơn tối đa.
- Cửa hàng **đổi giá** → đơn đã đặt bị tính lại theo giá mới.
- Nhân viên chuyển trạng thái **nhảy bước** hoặc chuyển đơn đã hủy.
- Khách xem / hủy được **đơn của người khác**.
- Đăng xuất rồi nhưng **token cũ vẫn dùng được**.

**1.2. Mục tiêu** – Xây dựng web full-stack: back-end REST (Spring Boot), giao diện React, CSDL MySQL; giải quyết đúng các tình huống trên.

**1.3. Phạm vi** – Tài khoản & hồ sơ; bảng giá + tìm kiếm + tạm tính; khung nhận đồ; đặt lịch, hủy, theo dõi đơn; quản lý dịch vụ, khung, đơn; lọc đơn; thống kê theo năm.

**1.4. Đối tượng sử dụng** – 2 vai trò: **CUSTOMER** (khách, tự đăng ký) và **STAFF** (nhân viên, tạo sẵn). Khách chưa đăng nhập xem được trang chủ, bảng giá, khung giờ, tính tiền tạm.

---

## CHƯƠNG 2. PHÂN TÍCH YÊU CẦU (2–3 trang)

### 2.1. Yêu cầu chức năng

**Bảng 2.1. Chức năng theo vai trò và API tương ứng** (20 endpoint – nguồn `docs/03-API-SPEC.md`)

| Vai trò | Chức năng | API |
|---|---|---|
| Khách vãng lai | Đăng ký, đăng nhập | `POST /api/auth/register`, `/login` |
| Khách vãng lai | Xem bảng giá, tìm theo tên, lọc theo nhóm | `GET /api/services?keyword=&category=` |
| Khách vãng lai | Xem khung nhận đồ + số lượt còn nhận | `GET /api/slots?from=&to=` |
| Khách vãng lai | Tính tiền tạm theo đơn giá hiện hành | `POST /api/orders/estimate` |
| Đã đăng nhập | Đăng xuất; xem, sửa hồ sơ (họ tên, SĐT, địa chỉ) | `POST /api/auth/logout`, `GET/PUT /api/users/me` |
| Khách hàng | Đặt lịch nhận đồ | `POST /api/orders` |
| Khách hàng | Xem đơn của tôi (= lịch sử dùng dịch vụ), chi tiết + lịch sử xử lý | `GET /api/orders/my`, `GET /api/orders/{id}` |
| Khách hàng | Hủy đơn khi còn "Chờ nhận đồ" | `POST /api/orders/{id}/cancel` |
| Nhân viên | Thêm, sửa, ngừng / mở lại dịch vụ | `POST /api/services`, `PUT /api/services/{id}` |
| Nhân viên | Tạo, sửa, đóng/mở, xóa khung nhận đồ | `POST /api/slots`, `PUT/DELETE /api/slots/{id}` |
| Nhân viên | Lọc đơn theo ngày, dịch vụ, trạng thái, mã | `GET /api/staff/orders?date=&serviceId=&status=&code=` |
| Nhân viên | Chuyển trạng thái đơn sang bước kế tiếp | `PUT /api/staff/orders/{id}/status` |
| Nhân viên | Thống kê theo năm | `GET /api/staff/stats?year=` |

### 2.2. Yêu cầu phi chức năng
- **Bảo mật:** mật khẩu băm BCrypt; JWT (HS256) gửi qua header `Authorization: Bearer`; đăng xuất làm mất hiệu lực token cũ (`token_version`); phân quyền theo URL ở `SecurityConfig` + kiểm tra chủ sở hữu trong Service.
- **Toàn vẹn dữ liệu:** giữ chỗ bằng 1 câu `UPDATE` có điều kiện (không vượt số đơn tối đa khi đặt đồng thời); đơn giá lưu lúc đặt; UNIQUE mã dịch vụ, mã đơn, SĐT; mọi thao tác nhiều bước trong `@Transactional`.
- **Dễ dùng:** giao diện tiếng Việt, dùng được trên điện thoại; mọi form kiểm tra trước khi gửi và hiện lý do server trả về; tiền dạng 25.000₫, ngày dd/MM/yyyy.

### 2.3. Sơ đồ use case (Hình 2.1)
Vẽ bằng draw.io / StarUML: 3 actor (Khách vãng lai, Khách hàng, Nhân viên), mỗi use case = 1 dòng ở Bảng 2.1. Khách hàng và Nhân viên **kế thừa** "Đăng nhập / Đăng xuất / Sửa hồ sơ".

### 2.4. Quy tắc nghiệp vụ đã hiện thực (rút gọn từ `docs/02-THIET-KE.md`, R1–R23)
- Tự đăng ký luôn là CUSTOMER; SĐT 10 số bắt đầu bằng 0, không trùng (kể cả khi đổi SĐT).
- Dịch vụ: mã duy nhất, giá > 0, thời gian > 0; **không xóa**, chỉ ngừng cung cấp → không đặt mới được nhưng đơn cũ vẫn hiển thị.
- Khung: giờ kết thúc > bắt đầu; không tạo cho ngày đã qua; **không trùng giờ** khung khác cùng ngày; không giảm tối đa xuống dưới số đã đặt; không xóa khung đã có đơn; có thể đóng/mở.
- Đặt đơn: ≥ 1 dịch vụ, không lặp; khung phải đang mở, chưa qua giờ, còn chỗ; cấp mã `DH000012`; **lưu đơn giá lúc đặt**.
- Trạng thái chỉ đi **đúng 1 bước**: Chờ nhận đồ → Đã nhận đồ → Đang xử lý → Sẵn sàng trả → Hoàn thành; mỗi lần lưu 1 dòng lịch sử (ai, lúc nào, ghi chú).
- Khách chỉ hủy **đơn của mình** khi còn "Chờ nhận đồ" → trả lại 1 chỗ cho khung; chỉ xem đơn của mình.
- Thống kê chỉ tính đơn **Hoàn thành**, theo **tháng hoàn thành**.

---

## CHƯƠNG 3. THIẾT KẾ HỆ THỐNG (4–5 trang)

### 3.1. Kiến trúc tổng thể (Hình 3.1)

```mermaid
flowchart LR
    B["Trình duyệt<br/>React 19 + Vite<br/>localhost:5173"] -- "HTTP JSON<br/>Authorization: Bearer token" --> S["Spring Boot 4.2<br/>REST API /api<br/>localhost:8080"]
    S -- "Spring Data JPA<br/>(Hibernate)" --> D[("MySQL 8<br/>DB giat_la")]
```
Viết 1 đoạn: FE gọi API qua `axios` (file `api.js` tự gắn token); BE không giữ session (STATELESS), mỗi request tự mang token; CORS chỉ cho `localhost:5173` và `:3000`.

### 3.2. Kiến trúc phân tầng (Hình 3.2)

```mermaid
flowchart LR
    C[Controller<br/>nhận request, @Valid] --> SV[Service<br/>quy tắc nghiệp vụ, @Transactional] --> R[Repository<br/>truy vấn DB] --> DB[(MySQL)]
    SV -. dùng .-> E[Entity / DTO]
    X[GlobalExceptionHandler] -. bắt lỗi mọi controller → JSON .-> C
    F[JwtAuthFilter + SecurityConfig] -. chạy trước mọi request .-> C
```
Package `com.kiettran.cuoikiweb`: `config` (SecurityConfig, DataInitializer) · `security` (JwtService, JwtAuthFilter) · `entity` · `repository` · `dto` · `service` · `controller` · `exception`.
Front-end `fe-full/src`: `api.js`, `AuthContext.jsx`, `utils.js`, `components/` (Layout, Header, Footer, StaffNav, ProtectedRoute, Field, StatusBadge, Timeline, Icons), `pages/` (mỗi màn hình 1 file).

### 3.3. Thiết kế cơ sở dữ liệu

Chụp **Hình 3.3. ERD** bằng MySQL Workbench: *Database → Reverse Engineer → chọn DB `giat_la`* → chụp sơ đồ (giống báo cáo mẫu). Hoặc dùng sơ đồ dưới (dán vào https://mermaid.live → Export PNG):

```mermaid
erDiagram
    users ||--o{ service_orders : "đặt (customer_id)"
    users ||--o{ order_histories : "cập nhật (changed_by_id)"
    pickup_slots ||--o{ service_orders : "giữ chỗ (slot_id)"
    service_orders ||--|{ order_items : "gồm (order_id)"
    laundry_services ||--o{ order_items : "dùng (service_id)"
    service_orders ||--|{ order_histories : "lịch sử (order_id)"

    users {
        bigint id PK
        varchar phone UK "10 số, đăng nhập"
        varchar password "BCrypt"
        varchar full_name
        varchar address
        enum role "CUSTOMER | STAFF"
        int token_version "đăng xuất +1"
        datetime created_at
    }
    laundry_services {
        bigint id PK
        varchar code UK
        varchar name
        varchar category "nhóm, có thể null"
        varchar unit "kg, cái, bộ..."
        decimal unit_price "giá hiện hành"
        int processing_hours
        bit active "false = ngừng cung cấp"
    }
    pickup_slots {
        bigint id PK
        date slot_date
        time start_time
        time end_time
        int max_orders
        int booked_count "đang giữ chỗ"
        bit active "false = đã đóng"
    }
    service_orders {
        bigint id PK
        varchar code UK "DH000012"
        bigint customer_id FK
        bigint slot_id FK
        varchar pickup_address
        varchar note
        enum status
        decimal total_amount
        datetime created_at
        datetime completed_at "dùng cho thống kê"
    }
    order_items {
        bigint id PK
        bigint order_id FK
        bigint service_id FK
        varchar service_name "chụp lúc đặt"
        varchar unit "chụp lúc đặt"
        decimal unit_price "GIÁ LÚC ĐẶT"
        decimal quantity "VD 2.5"
        decimal line_total
    }
    order_histories {
        bigint id PK
        bigint order_id FK
        enum status
        varchar note
        bigint changed_by_id FK
        datetime changed_at
    }
```

Đoạn mở đầu: *Hibernate tự tạo 6 bảng từ entity (`ddl-auto=update`). Tệp `database/giat_la.sql` nạp dữ liệu mẫu: 10 tài khoản (1 nhân viên, 9 khách), 10 dịch vụ chia 4 nhóm, 75 khung nhận đồ, 66 đơn đủ 6 trạng thái, 270+ dòng lịch sử.*

**Bảng 3.1. Các bảng và ràng buộc quan trọng**

| Bảng | Vai trò | Ràng buộc / điểm đáng chú ý |
|---|---|---|
| users | Khách hàng và nhân viên | UNIQUE `phone`; `password` lưu BCrypt; `role` ENUM; `token_version` để thu hồi token khi đăng xuất |
| laundry_services | Bảng giá | UNIQUE `code`; giá > 0, thời gian > 0 (kiểm ở DTO); `active` – không xóa, chỉ ngừng |
| pickup_slots | Khung nhận đồ | `booked_count ≤ max_orders` (giữ bằng UPDATE có điều kiện); `active` mặc định 1; không trùng giờ cùng ngày (kiểm ở Service) |
| service_orders | Đơn dịch vụ | UNIQUE `code`; FK `customer_id`, `slot_id`; `completed_at` chỉ có khi Hoàn thành |
| order_items | Dòng dịch vụ trong đơn | **Bản sao** tên, đơn vị, đơn giá lúc đặt → đổi giá không ảnh hưởng đơn cũ |
| order_histories | Lịch sử xử lý | Mỗi lần đổi trạng thái 1 dòng: trạng thái, ghi chú, người đổi, thời điểm |

### 3.4. Thiết kế API
- 20 endpoint, chia 7 nhóm (Bảng 3.2: Xác thực 3 · Hồ sơ 2 · Dịch vụ 3 · Khung 4 · Đơn – khách 5 · Đơn – nhân viên 2 · Thống kê 1).
- Phân quyền **tập trung ở `SecurityConfig`** theo URL: công khai / đã đăng nhập / `hasRole("CUSTOMER")` / `hasRole("STAFF")`.
- **Định dạng lỗi thống nhất** (mọi API) do `GlobalExceptionHandler` tạo:
```json
{ "status": 400, "message": "Dữ liệu không hợp lệ",
  "errors": { "phone": "Số điện thoại phải gồm 10 chữ số, bắt đầu bằng 0" },
  "timestamp": "2026-12-16T20:15:30" }
```

**Bảng 3.3. Mã HTTP và ví dụ lý do** (thay cho bảng ErrorCode của báo cáo mẫu)

| HTTP | Khi nào | Ví dụ `message` |
|---|---|---|
| 400 | Dữ liệu sai, kèm `errors` từng ô | "Dữ liệu không hợp lệ" / "Giờ kết thúc phải sau giờ bắt đầu" |
| 401 | Chưa đăng nhập, token sai / đã đăng xuất, sai mật khẩu | "Số điện thoại hoặc mật khẩu không đúng" |
| 403 | Sai vai trò, xem/hủy đơn người khác | "Bạn không có quyền xem đơn này" |
| 404 | Không tìm thấy | "Không tìm thấy đơn" |
| 409 | Xung đột nghiệp vụ | "Khung giờ này đã đủ số đơn…", "Mã dịch vụ đã tồn tại", "Không thể chuyển từ … sang …", "Trùng giờ với khung 08:00 – 10:00" |

### 3.5. Thiết kế giao diện
- Thiết kế bằng **Claude Design** (bộ FreshFold), sau đó viết bản **điều chỉnh** `docs/design/DIEU-CHINH.md` để khớp đề + API (bỏ phần BE không có, thêm màn thiếu).
- Màu: Navy `#1b2a6b`, Vàng `#ffe14d`, Hồng `#ff6fae`, nền kem `#fffbea`; font tiêu đề **Paytone One**, nội dung **Varela Round**; bo góc 10/16/24 px; bóng đổ "pop" lệch 8 px.
- Khách: Header dính trên cùng (Dịch vụ · Bảng giá · Cách hoạt động · Giờ lấy đồ · Hỏi đáp · Đơn hàng). Nhân viên: menu dọc trái (Tổng quan · Đơn hàng · Khung nhận đồ · Dịch vụ & giá · Thống kê · Hồ sơ).
- 6 màu trạng thái đơn: vàng (Chờ nhận) · xanh dương (Đã nhận) · tím (Đang xử lý) · xanh lá nhạt (Sẵn sàng) · xanh lá (Hoàn thành) · xám (Đã hủy).

---

## CHƯƠNG 4. KỸ THUẬT ÁP DỤNG (1–2 trang)

Mỗi kỹ thuật 2–3 câu: **là gì** + **nhóm dùng để làm gì**.
- **Spring Boot 4.2 (Java 17, Gradle)** – khung ứng dụng có sẵn máy chủ nhúng Tomcat, tự cấu hình.
- **Spring Data JPA / Hibernate** – ánh xạ entity ↔ bảng; repository tự sinh câu truy vấn từ tên hàm (`existsByPhoneAndIdNot`); `@Query` JPQL cho truy vấn lọc và câu `UPDATE` giữ chỗ.
- **Spring Security + JWT (jjwt 0.12.6, HS256)** – chuỗi bộ lọc; `JwtAuthFilter` đọc token; phân quyền theo URL; **BCrypt** băm mật khẩu.
- **Bean Validation** – `@NotBlank`, `@Pattern`, `@Positive`… trên DTO; lỗi gom thành `errors` theo từng ô.
- **@Transactional** – các bước đặt đơn / hủy đơn cùng thành công hoặc cùng hoàn tác.
- **MySQL 8 (InnoDB)** – giao dịch, khóa dòng khi UPDATE; collation `utf8mb4_0900_ai_ci` → tìm kiếm **không phân biệt hoa thường và dấu** (gõ "giat" ra "Giặt").
- **React 19 + Vite 8 + React Router 7** – giao diện theo component, điều hướng phía trình duyệt; `useState`, `useEffect`, Context (`AuthContext`).
- **Axios** – gọi API; **interceptor** tự gắn token và xử lý 401 ở một chỗ.
- **Recharts 3** – biểu đồ cột doanh thu 12 tháng.
- **CSS thuần + design tokens** (không dùng thư viện UI) – lấy `tokens.css`, `bundle.css` từ bản thiết kế.

---

## CHƯƠNG 5. TRIỂN KHAI THỰC HIỆN (6–7 trang)

### 5.1. Cấu trúc dự án và cách chạy
```
.
├── src/main/java/com/kiettran/cuoikiweb   Back-end Spring Boot
├── src/main/resources/application.properties
├── fe-full/                                Front-end React + Vite
├── database/giat_la.sql                    Dữ liệu mẫu
├── docs/                                   Kế hoạch, thiết kế, API, báo cáo, bản thiết kế giao diện
└── api-test.http                           Bộ request thử API (IntelliJ)
```
Các bước: `mysql -u root -p < database/giat_la.sql` → chạy BE (`gradlew.bat bootRun`, cổng 8080) → `cd fe-full && npm install && npm run dev` (cổng 5173). Tài khoản demo (mật khẩu `123456`): nhân viên `0900000001`, khách `0911111111`.

**Bảng 5.1. Cấu hình** – `DB_USERNAME`, `DB_PASSWORD` (biến môi trường hoặc sửa mặc định), `app.jwt.secret`, `app.jwt.expiration-minutes`, CORS `localhost:5173`, baseURL FE `http://localhost:8080/api`.

### 5.2. Các bài toán chính và cách giải quyết

> Mỗi bài viết theo 5 ý giống báo cáo mẫu: **Yêu cầu → Vấn đề (ví dụ cụ thể) → Giải pháp → Hiện thực (trích ≤ 15 dòng code + "Nguồn: file") → Kiểm chứng (test nào, kết quả)**. Có 1 hình trình tự / trạng thái cho bài 5.2.1 và 5.2.3.

#### 5.2.1. Không nhận quá số đơn tối đa khi nhiều khách đặt cùng lúc *(bài quan trọng nhất)*
- **Vấn đề:** khung 08:00–10:00 còn 1 chỗ; 2 khách bấm "Xác nhận" cùng lúc. Nếu code làm "đọc còn 1 chỗ → tăng booked_count → lưu" thì cả 2 cùng đọc thấy còn chỗ → khung nhận 6/5 đơn.
- **Giải pháp:** gộp "kiểm tra còn chỗ" và "tăng số đã đặt" vào **1 câu UPDATE có điều kiện**. MySQL khóa dòng khi UPDATE nên 2 câu chạy lần lượt; câu sau thấy đã đầy → cập nhật 0 dòng → báo 409. Tất cả nằm trong `@Transactional`: giữ chỗ xong mà lưu đơn lỗi thì chỗ cũng được trả lại (rollback).
- **Hiện thực:**
```java
@Modifying
@Query("UPDATE PickupSlot s SET s.bookedCount = s.bookedCount + 1 "
     + "WHERE s.id = :id AND s.bookedCount < s.maxOrders")
int reserve(@Param("id") Long id);

// SlotService.reserve
int updated = slotRepository.reserve(slotId);
if (updated == 0) throw new ConflictException(
        "Khung giờ này đã đủ số đơn, vui lòng chọn khung khác");
```
Nguồn: `repository/PickupSlotRepository.java`, `service/SlotService.java`, gọi trong `OrderService.createOrder`.
- **Hình 5.1 – trình tự:**
```mermaid
sequenceDiagram
    participant A as Khách A
    participant B as Khách B
    participant S as OrderService
    participant DB as MySQL (pickup_slots)
    A->>S: POST /orders (khung còn 1 chỗ)
    B->>S: POST /orders (cùng lúc)
    S->>DB: UPDATE ... SET booked+1 WHERE booked < max (giao dịch A)
    DB-->>S: 1 dòng → giữ chỗ được
    S-->>A: 201 DH000070
    S->>DB: UPDATE ... (giao dịch B, chờ A xong)
    DB-->>S: 0 dòng (đã đầy)
    S-->>B: 409 "Khung giờ này đã đủ số đơn"
```
- **Kiểm chứng:** TC07 – 5 yêu cầu đặt **đồng thời** vào khung còn 1 chỗ → đúng 1 yêu cầu 201, 4 yêu cầu 409; `booked_count` = `max_orders`.

#### 5.2.2. Lưu đơn giá tại thời điểm đặt
- **Vấn đề:** đơn đặt lúc giá 25.000₫/kg; tuần sau cửa hàng tăng lên 30.000₫. Nếu đơn chỉ lưu `service_id` rồi lấy giá từ bảng dịch vụ thì tổng tiền đơn cũ tự đổi.
- **Giải pháp:** mỗi dòng `order_items` **chụp lại** tên, đơn vị, đơn giá hiện hành lúc đặt; `line_total = đơn giá × số lượng` (làm tròn VNĐ); `total_amount` = tổng các dòng. Tạm tính (`/orders/estimate`) dùng chung hàm `buildItems` nên giá tạm tính = giá lưu vào đơn.
- **Hiện thực:** `OrderService.buildItems` – `item.setUnitPrice(service.getUnitPrice()); item.setLineTotal(service.getUnitPrice().multiply(r.getQuantity()).setScale(0, HALF_UP));`
- **Kiểm chứng:** TC08 – đặt đơn giá 20.000 → đổi giá dịch vụ thành 99.000 → xem lại đơn vẫn 20.000, tổng 50.000.

#### 5.2.3. Vòng đời đơn: chỉ đi đúng 1 bước, có lịch sử
- **Vấn đề:** nhân viên bấm nhầm "Hoàn thành" cho đơn chưa nhận đồ; chuyển trạng thái đơn đã hủy; khách hủy khi đồ đã được nhận.
- **Giải pháp:** enum `OrderStatus` có hàm `next()` trả **bước kế tiếp duy nhất**; server chỉ chấp nhận đúng bước đó, sai → 409 kèm gợi ý bước đúng. Hoàn thành ghi `completed_at`. Mỗi lần đổi thêm 1 dòng `order_histories`. Khách chỉ hủy khi `PENDING` và hủy xong **trả lại 1 chỗ** cho khung. FE chỉ hiện **1 nút** "Chuyển sang {nextStatusLabel}".
- **Hiện thực:** `entity/OrderStatus.java` (hàm `next()`), `OrderService.updateStatus`, `OrderService.cancelOrder`.
- **Hình 5.2 – sơ đồ trạng thái:**
```mermaid
stateDiagram-v2
    [*] --> PENDING: Khách đặt lịch
    PENDING --> RECEIVED: NV nhận đồ
    PENDING --> CANCELLED: Khách hủy (trả chỗ)
    RECEIVED --> PROCESSING
    PROCESSING --> READY
    READY --> COMPLETED: ghi completed_at
    COMPLETED --> [*]
    CANCELLED --> [*]
```
- **Kiểm chứng:** TC12–TC14.

#### 5.2.4. Xác thực JWT và đăng xuất thật (thu hồi token)
- **Vấn đề:** JWT tự hết hạn theo thời gian; chỉ kiểm chữ ký thì sau khi bấm đăng xuất, ai giữ token cũ vẫn gọi API được tới khi hết hạn.
- **Giải pháp:** bảng `users` có cột `token_version`; token mang claim `ver`. Mỗi request `JwtAuthFilter` so `ver` với DB; **đăng xuất = tăng `token_version` + 1** → mọi token cũ lệch số → coi như chưa đăng nhập → 401. Không cần bảng blacklist. Token lưu `id` (không lưu SĐT) nên đổi SĐT không làm mất phiên.
- **Hiện thực:** `security/JwtAuthFilter.java` (điều kiện `tokenVersion == user.getTokenVersion()`), `AuthService.logout`. FE: `api.js` – interceptor gắn `Authorization: Bearer`, gặp 401 thì xóa token và về `/login` (trừ chính API đăng nhập, để còn hiện "sai mật khẩu").
- **Kiểm chứng:** TC02.

#### 5.2.5. Phân quyền và chỉ xem dữ liệu của mình
- **Vấn đề:** khách đổi URL `/orders/21` để xem đơn người khác (IDOR); khách gọi thẳng API nhân viên.
- **Giải pháp:** 2 lớp. (1) `SecurityConfig` chặn theo URL + vai trò → 403. (2) Trong Service kiểm tra **chủ sở hữu**: khách xem/hủy đơn không phải của mình → 403. Menu FE ẩn theo vai trò + `ProtectedRoute` chỉ để giao diện gọn – **server vẫn tự chặn**.
- **Hiện thực:** `config/SecurityConfig.java`; `OrderService.getOrder` (so `order.getCustomer().getId()` với user hiện tại); `components/ProtectedRoute.jsx`.
- **Kiểm chứng:** TC10, TC11 + ảnh màn "Bạn không có quyền xem đơn này".

#### 5.2.6. Khung nhận đồ: không trùng giờ, không giảm dưới số đã đặt, đóng/mở
- **Giải pháp:** hai khung trùng khi `đầu1 < cuối2` **và** `đầu2 < cuối1` (08–10 và 10–12 nối tiếp thì không trùng); khi sửa bỏ qua chính khung đó. `max_orders` mới < `booked_count` → 409. Khung có đơn (kể cả đơn đã hủy) không xóa được. Đóng khung (`active=false`) → khách vẫn thấy nhưng làm mờ, đặt vào → 409. Cột `active` khai báo `default 1` để khi Hibernate thêm cột vào bảng đã có dữ liệu, khung cũ vẫn mở.
- **Hiện thực:** `SlotService.validate`, `SlotService.update`, `PickupSlot.isAvailable()`.
- **Kiểm chứng:** TC09.

#### 5.2.7. Lọc đơn kết hợp nhiều điều kiện + thống kê
- **Giải pháp lọc:** 1 câu JPQL, mỗi điều kiện dạng `(:x IS NULL OR …)` → tham số nào không gửi thì bỏ qua; lọc theo dịch vụ dùng `EXISTS` (không nhân bản dòng). Nguồn: `ServiceOrderRepository.search`.
- **Giải pháp thống kê:** lấy đơn `COMPLETED` có `completed_at` trong năm, vòng lặp cộng dồn → luôn đủ 12 tháng (tháng trống = 0), tổng số lượng theo đơn vị (`kg`, `cái`…), Top 5 dịch vụ theo số đơn (bằng nhau thì doanh thu cao hơn trước). Nguồn: `StatsService.getStats`.
- **Kiểm chứng:** TC15, TC16; ảnh trang Thống kê.

#### 5.2.8. Kiểm tra dữ liệu 2 lớp và hiển thị lý do bị từ chối (yêu cầu bắt buộc của đề)
- **Giải pháp:** FE kiểm tra trước khi gửi (đỡ gọi server vô ích); BE kiểm tra lại bằng Bean Validation + quy tắc nghiệp vụ (không tin FE). Lỗi trả về theo 1 định dạng: `errors` → hiện **đỏ dưới từng ô** (component `Field`), `message` → hộp đỏ chung. Mọi trang dùng chung `getErrorMessage`, `getFieldErrors` trong `api.js`.
- **Ví dụ ảnh:** đăng ký trùng SĐT (409), tạo khung trùng giờ, đặt khung đã đầy, đổi SĐT trùng.

**Bảng 5.2. Tổng hợp các bài toán chính**

| Bài toán | Rủi ro | Cách giải quyết | Vị trí trong mã | Kiểm chứng |
|---|---|---|---|---|
| Vượt số đơn tối đa | 2 khách chiếm chỗ cuối | UPDATE có điều kiện + @Transactional | `PickupSlotRepository.reserve` | TC07 |
| Giá thay đổi | Đơn cũ bị tính lại | Chụp đơn giá vào `order_items` | `OrderService.buildItems` | TC08 |
| Vòng đời đơn | Nhảy bước, hủy sai lúc | `OrderStatus.next()`, lịch sử | `OrderService.updateStatus/cancelOrder` | TC12–14 |
| Đăng xuất | Token cũ còn dùng được | `token_version` | `JwtAuthFilter`, `AuthService.logout` | TC02 |
| Quyền dữ liệu | Xem/hủy đơn người khác | SecurityConfig + kiểm tra chủ sở hữu | `SecurityConfig`, `OrderService.getOrder` | TC10–11 |
| Khung giờ | Trùng giờ, giảm dưới số đã đặt | Kiểm tra trong Service | `SlotService.validate/update` | TC09 |
| Lọc & thống kê | Tổ hợp bộ lọc bùng nổ | `(:x IS NULL OR …)` + EXISTS | `ServiceOrderRepository.search`, `StatsService` | TC15–16 |
| Lý do bị từ chối | Người dùng không biết sai gì | Lỗi JSON thống nhất + hiển thị dưới ô | `GlobalExceptionHandler`, `api.js`, `Field.jsx` | TC03–06 |

---

## CHƯƠNG 6. KẾT QUẢ THỰC HIỆN (3–4 trang)

Chụp từ web đang chạy (BE 8080, FE 5173, dữ liệu `giat_la.sql`), màn hình 1440×900. Mỗi ảnh 1–2 câu mô tả **số liệu thật trên ảnh**.

| Hình | Màn hình | Nội dung nên thấy trong ảnh |
|---|---|---|
| 6.1 | Trang chủ | Ô "Tính giá giặt" (kéo kg + đồ tính theo cái + tổng tiền), đếm ngược khung gần nhất |
| 6.2 | Bảng giá | Ô tìm kiếm, nút lọc nhóm, cột số lượng, khung tạm tính bên phải |
| 6.3 | Đặt lịch | 3 bước, khung đầy/đã qua bị làm mờ, "Còn X chỗ", tóm tắt + "Dự kiến xong" |
| 6.4 | Đặt thành công | Mã đơn DH…, badge "Chờ nhận đồ" |
| 6.5 | Đơn của tôi | Danh sách bên trái + chi tiết, dòng thời gian lịch sử, nút Hủy có ô lý do |
| 6.6 | Lý do bị từ chối | Ghép 2–3 ảnh nhỏ: đăng ký trùng SĐT; xem đơn người khác (403); tạo khung trùng giờ |
| 6.7 | NV – Tổng quan | Doanh thu tháng + % so với tháng trước, biểu đồ, Top 5, khung hôm nay, đơn cần xử lý |
| 6.8 | NV – Đơn hàng | Nút lọc trạng thái có số đếm, bảng đơn, chi tiết + "Chuyển sang …" |
| 6.9 | NV – Khung nhận đồ | 14 ngày, thẻ khung có thanh tiến độ, Đóng khung / ± |
| 6.10 | NV – Dịch vụ | Bảng có nhóm, công tắc đang cung cấp, form thêm/sửa |
| 6.11 | NV – Thống kê | 3 thẻ số, biểu đồ 12 tháng, Top 5 |

> Chụp bằng tài khoản trong `giat_la.sql` (không dùng tài khoản cá nhân có SĐT thật).

---

## CHƯƠNG 7. KẾT QUẢ KIỂM THỬ (2 trang)

### 7.1. Chiến lược kiểm thử
Ba cách, đều chạy trên ứng dụng thật (BE + MySQL), ngày 16/12/2026:
1. **Kiểm thử API tự động** (script Node.js gọi 20 API, tạo dữ liệu thử riêng rồi dọn sạch): **76 tình huống, 76 đạt**, bao phủ R1–R23.
2. **Kiểm thử giao diện** (Chrome không giao diện bấm như người dùng: đặt lịch → xem → hủy; nhân viên chuyển trạng thái, đóng/mở khung…): **29 tình huống, 29 đạt, 0 lỗi JavaScript**.
3. **Kiểm tra toàn vẹn dữ liệu** bằng 17 câu SQL (số đã đặt = số đơn chưa hủy, tổng tiền = tổng dòng, trạng thái = dòng lịch sử cuối, mật khẩu đã băm…): **17/17 đúng**.
4. Thủ công: file `api-test.http` (IntelliJ) chạy lần lượt từng request.

### 7.2. Các test case tiêu biểu

**Bảng 7.1**

| Mã | Chức năng | Các bước | Kết quả mong đợi | Thực tế | Đạt |
|---|---|---|---|---|---|
| TC01 | Đăng ký | Gửi kèm `role: "STAFF"`; đăng ký lại cùng SĐT | 201 vai trò CUSTOMER; lần 2 → 409 "Số điện thoại đã được đăng ký" | Đúng | Đạt |
| TC02 | Đăng xuất | Đăng nhập → đăng xuất → gọi `/users/me` bằng token cũ | 200; rồi 401 | Đúng | Đạt |
| TC03 | Kiểm tra form | Đăng ký SĐT "123", mật khẩu "1", họ tên rỗng | 400, `errors` có `phone`, `password`, `fullName` | Đúng | Đạt |
| TC04 | Đổi SĐT | Đổi sang SĐT của người khác; đổi sang số mới | 409; 200, đăng nhập bằng số mới được, số cũ bị từ chối | Đúng | Đạt |
| TC05 | Dịch vụ | Thêm thiếu dữ liệu; thêm trùng mã; khách gọi API thêm | 400 có `errors`; 409; 403 | Đúng | Đạt |
| TC06 | Ngừng dịch vụ | Tắt dịch vụ → xem bảng giá → đặt đơn có dịch vụ đó | Khách không thấy, NV vẫn thấy; đặt → 409 "…đã ngừng cung cấp"; đơn cũ vẫn hiển thị | Đúng | Đạt |
| TC07 | **Đặt đồng thời** | 5 yêu cầu cùng lúc vào khung còn 1 chỗ | 1 × 201, 4 × 409; không vượt tối đa | Đúng | Đạt |
| TC08 | Giá lúc đặt | Đặt đơn → tăng giá dịch vụ → xem lại đơn | Đơn giữ giá cũ | Đúng | Đạt |
| TC09 | Khung giờ | Tạo khung trùng giờ; khung nối tiếp; giảm tối đa < số đã đặt; xóa khung có đơn; đóng khung rồi đặt | 409; 201; 409; 409; 409 "đã đóng" | Đúng | Đạt |
| TC10 | Quyền xem dữ liệu | Khách B xem / hủy đơn của khách A | 403; 403 | Đúng | Đạt |
| TC11 | Phân quyền vai trò | Khách gọi API nhân viên; không gửi token | 403; 401 | Đúng | Đạt |
| TC12 | Nhảy bước | Chuyển "Chờ nhận đồ" → "Hoàn thành" | 409 kèm gợi ý "Đã nhận đồ" | Đúng | Đạt |
| TC13 | Đúng bước | Chuyển lần lượt 4 bước | Mỗi bước thêm 1 dòng lịch sử (ghi chú, người đổi); Hoàn thành có `completedAt` | Đúng | Đạt |
| TC14 | Hủy đơn | Hủy khi đã nhận đồ; hủy khi còn chờ | 409; 200 và khung được trả lại 1 chỗ | Đúng | Đạt |
| TC15 | Lọc đơn | Lọc trạng thái + dịch vụ + ngày; lọc 1 phần mã | Đúng đơn cần tìm | Đúng | Đạt |
| TC16 | Thống kê | Gọi thống kê năm | Đủ 12 tháng, tổng tháng = tổng năm, Top ≤ 5 giảm dần | Đúng | Đạt |

### 7.3. Tổng hợp

**Bảng 7.2**

| Nhóm kiểm thử | Số tình huống | Đạt | Thất bại |
|---|---|---|---|
| API – xác thực, đăng xuất, hồ sơ, định dạng lỗi | 17 | 17 | 0 |
| API – dịch vụ, tìm kiếm, khung nhận đồ (đóng/mở, trùng giờ) | 27 | 27 | 0 |
| API – đặt đơn, trạng thái, hủy, lọc, thống kê | 32 | 32 | 0 |
| Giao diện (bấm thật trên trình duyệt) | 29 | 29 | 0 |
| Toàn vẹn dữ liệu (SQL) | 17 | 17 | 0 |
| **Tổng** | **122** | **122** | **0** |

Hình 7.1: ảnh màn hình kết quả chạy kiểm thử (terminal "KẾT QUẢ: 76/76 đạt").

---

## KẾT LUẬN (½ trang, không bắt buộc nhưng nên có)
- Đã làm được: toàn bộ chức năng Đề 18 + phần mở rộng (nhóm dịch vụ, đóng/mở khung, chặn trùng giờ, đổi SĐT, trang chủ, tổng quan nhân viên, xuất CSV).
- Hạn chế: chưa có thanh toán online, chưa gửi SMS/email thông báo, 1 khách chỉ 1 địa chỉ, chưa có vai trò quản trị.
- Hướng phát triển: vai trò ADMIN quản lý nhân viên, nhiều địa chỉ, sửa đơn khi còn chờ, thông báo khi đơn đổi trạng thái.
