# Thiết kế hệ thống – Đề 18

## 1. Vai trò

| Vai trò | Mã | Cách có tài khoản | Được làm |
|---|---|---|---|
| Khách hàng | `CUSTOMER` | Tự đăng ký | Sửa hồ sơ, xem bảng giá, tính tiền tạm, đặt lịch, hủy đơn chưa nhận, xem đơn + lịch sử xử lý **của mình** |
| Nhân viên | `STAFF` | Tạo sẵn trong dữ liệu mẫu | Quản lý dịch vụ, khung nhận đồ, xem/lọc **tất cả** đơn, cập nhật trạng thái, xem thống kê |

Đăng nhập bằng **số điện thoại + mật khẩu**.

## 2. Quy tắc nghiệp vụ (đối chiếu từng ý của đề)

Mỗi quy tắc có mã `R..`. Báo cáo kiểm thử và comment trong code dùng lại các mã này.

### 2.1 Tài khoản và hồ sơ
- **R1** Đăng ký: SĐT gồm 10 số, bắt đầu bằng 0, **không trùng**; mật khẩu ≥ 6 ký tự; họ tên bắt buộc.
- **R2** Tài khoản tự đăng ký luôn là `CUSTOMER` (server tự gán, không nhận `role` từ client).
- **R3** Mật khẩu lưu dạng băm BCrypt.
- **R4** Sau khi đăng xuất, token cũ bị từ chối (401) → phải đăng nhập lại.
- **R5** Khách sửa được họ tên, **số điện thoại**, địa chỉ nhận trả đồ. SĐT mới không được trùng tài khoản khác (409); đổi xong thì lần sau đăng nhập bằng số mới (token đang dùng vẫn hợp lệ vì token lưu id).

### 2.2 Quản lý dịch vụ (STAFF)
- **R6** Dịch vụ gồm: mã (duy nhất), tên, **nhóm** (không bắt buộc, VD "Giặt sấy"), đơn vị tính (kg / cái / bộ…), đơn giá > 0, thời gian xử lý dự kiến (giờ) > 0.
- **R7** Không xóa dịch vụ, chỉ **ngừng cung cấp** (`active = false`) để đơn cũ vẫn hiển thị đúng. Dịch vụ đã ngừng thì không đặt mới được.

### 2.3 Khung nhận đồ (STAFF)
- **R8** Khung gồm ngày, giờ bắt đầu, giờ kết thúc, số đơn tối đa. Giờ kết thúc > giờ bắt đầu; số đơn tối đa ≥ 1; không tạo khung cho ngày đã qua; **không trùng giờ** với khung khác cùng ngày (nối tiếp 08–10 và 10–12 thì được). Nhân viên có thể **đóng / mở** khung (`active`).
- **R9** Số lượt còn nhận = số đơn tối đa − số đơn đang giữ chỗ.
- **R10** Khi sửa, số đơn tối đa không được nhỏ hơn số đơn đang giữ chỗ.
- **R11** Chỉ xóa được khung chưa có đơn nào.

### 2.4 Tra cứu, chọn dịch vụ
- **R12** Ai cũng xem được bảng giá và tìm theo tên.
- **R13** Tiền tạm tính = Σ (số lượng × **đơn giá hiện hành**). Số lượng phải > 0.

### 2.5 Đặt lịch nhận đồ (CUSTOMER)
- **R14** Đơn phải có ≥ 1 dịch vụ, không lặp dịch vụ, và các dịch vụ phải đang cung cấp.
- **R15** Khung phải tồn tại, **đang mở**, **chưa qua giờ bắt đầu** và **còn chỗ**. Việc kiểm tra và giữ chỗ dùng 1 câu `UPDATE` có điều kiện, nên khi 2 người cùng đặt chỗ cuối thì chỉ 1 người thành công.
- **R16** Cấp mã đơn dạng `DH000001`; trạng thái ban đầu là "Chờ nhận đồ".
- **R17** **Lưu tên, đơn vị, đơn giá tại thời điểm đặt** vào từng dòng của đơn, nên sau này đổi giá thì đơn cũ không bị ảnh hưởng.

### 2.6 Quản lý đơn
- **R18** Trạng thái chỉ được chuyển **đúng 1 bước kế tiếp** (xem mục 3). Mỗi lần đổi lưu 1 dòng lịch sử: trạng thái, ghi chú, người đổi, thời điểm.
- **R19** Khách **chỉ hủy được đơn của mình**, và chỉ khi đơn đang "Chờ nhận đồ". Hủy xong thì **trả lại 1 chỗ** cho khung.
- **R20** Khách chỉ xem được đơn của mình (xem đơn người khác → 403).
- **R21** Khi chuyển sang "Hoàn thành", ghi lại thời điểm hoàn thành (dùng để tính doanh thu theo tháng).

### 2.7 Tra cứu và thống kê (STAFF)
- **R22** Lọc đơn theo ngày nhận đồ, dịch vụ, trạng thái, mã đơn (kết hợp được với nhau).
- **R23** Thống kê theo năm, chỉ tính các đơn **Hoàn thành**:
  - số đơn hoàn thành và doanh thu **theo từng tháng** (tính theo tháng hoàn thành);
  - tổng số lượng đã xử lý (cộng riêng theo từng đơn vị tính: kg, cái…);
  - **5 dịch vụ được sử dụng nhiều nhất**, xếp theo số đơn có dùng dịch vụ đó.

## 3. Luồng trạng thái đơn

```
                 (khách hủy, chỉ khi đơn còn ở bước này)
PENDING ───────────────────────────────────────────► CANCELLED
   │
   ▼  (nhân viên)
RECEIVED ──► PROCESSING ──► READY ──► COMPLETED
```

| Mã | Hiển thị | Bước kế tiếp |
|---|---|---|
| `PENDING` | Chờ nhận đồ | `RECEIVED` |
| `RECEIVED` | Đã nhận đồ | `PROCESSING` |
| `PROCESSING` | Đang xử lý | `READY` |
| `READY` | Sẵn sàng trả | `COMPLETED` |
| `COMPLETED` | Hoàn thành | – (kết thúc) |
| `CANCELLED` | Đã hủy | – (kết thúc) |

Bước kế tiếp được khai báo **ngay trong enum `OrderStatus`**. Muốn thêm trạng thái mới (ví dụ "Đang giao trả") thì chỉ cần sửa enum này.

## 4. Cơ sở dữ liệu (6 bảng)

```
users 1───* service_orders *───1 pickup_slots
                 │ 1
        ┌────────┴────────┐
        * order_items     * order_histories ───1 users (người đổi)
        │ *
        1 laundry_services
```

### `users` – tài khoản
| Cột | Kiểu | Ghi chú |
|---|---|---|
| id | BIGINT PK | tự tăng |
| phone | VARCHAR(10) UNIQUE | tên đăng nhập |
| password | VARCHAR(100) | đã băm BCrypt |
| full_name | VARCHAR(100) | |
| address | VARCHAR(255) | địa chỉ nhận trả đồ mặc định |
| role | VARCHAR(20) | `CUSTOMER` / `STAFF` |
| token_version | INT | tăng 1 mỗi lần đăng xuất |
| created_at | DATETIME | |

### `laundry_services` – dịch vụ / bảng giá
| Cột | Kiểu | Ghi chú |
|---|---|---|
| id | BIGINT PK | |
| code | VARCHAR(20) UNIQUE | VD `GT01` |
| name | VARCHAR(100) | VD "Giặt thường" |
| unit | VARCHAR(20) | VD "kg", "cái", "bộ" |
| unit_price | DECIMAL(12,0) | đơn giá hiện hành (VNĐ) |
| processing_hours | INT | thời gian xử lý dự kiến (giờ) |
| active | BOOLEAN | đang cung cấp hay không (Java: `boolean`; Hibernate tự tạo cột `bit(1)` trong MySQL) |

### `pickup_slots` – khung nhận đồ
| Cột | Kiểu | Ghi chú |
|---|---|---|
| id | BIGINT PK | |
| slot_date | DATE | |
| start_time | TIME | |
| end_time | TIME | |
| max_orders | INT | số đơn tối đa |
| booked_count | INT | số đơn đang giữ chỗ (không tính đơn đã hủy) |

### `service_orders` – đơn dịch vụ
| Cột | Kiểu | Ghi chú |
|---|---|---|
| id | BIGINT PK | |
| code | VARCHAR(20) UNIQUE | `DH000001` |
| customer_id | FK → users | |
| slot_id | FK → pickup_slots | |
| pickup_address | VARCHAR(255) | địa chỉ nhận đồ của đơn này |
| note | VARCHAR(500) | ghi chú của khách |
| status | VARCHAR(20) | xem mục 3 |
| total_amount | DECIMAL(14,0) | tổng tiền theo đơn giá lúc đặt |
| created_at | DATETIME | |
| completed_at | DATETIME NULL | thời điểm chuyển sang "Hoàn thành" |

### `order_items` – các dòng dịch vụ trong đơn
| Cột | Kiểu | Ghi chú |
|---|---|---|
| id | BIGINT PK | |
| order_id | FK → service_orders | |
| service_id | FK → laundry_services | |
| service_name | VARCHAR(100) | **bản sao** lúc đặt |
| unit | VARCHAR(20) | **bản sao** lúc đặt |
| unit_price | DECIMAL(12,0) | **đơn giá lúc đặt** |
| quantity | DECIMAL(10,2) | số lượng / khối lượng dự kiến |
| line_total | DECIMAL(14,0) | unit_price × quantity |

### `order_histories` – lịch sử xử lý
| Cột | Kiểu | Ghi chú |
|---|---|---|
| id | BIGINT PK | |
| order_id | FK → service_orders | |
| status | VARCHAR(20) | trạng thái mới |
| note | VARCHAR(500) | |
| changed_by_id | FK → users | người đổi |
| changed_at | DATETIME | |

## 5. Bảo mật với JWT

```
Đăng nhập:   POST /api/auth/login (phone, password)
             → so khớp BCrypt → tạo JWT { sub: userId, role, ver: tokenVersion, exp: +24h }

Mỗi request: Header "Authorization: Bearer <token>"
             → JwtAuthFilter: kiểm tra chữ ký + hạn dùng → lấy user từ DB
             → so ver trong token với users.token_version (khác nhau → coi như chưa đăng nhập)
             → gắn user vào SecurityContext với quyền ROLE_CUSTOMER / ROLE_STAFF

Phân quyền:  SecurityConfig khai báo quyền theo URL (tất cả nằm ở 1 chỗ)
             + trong Service kiểm tra thêm "đơn này có phải của mình không" (R20)

Đăng xuất:   POST /api/auth/logout → token_version + 1 → mọi token cũ không còn hợp lệ (R4)
```

Server không lưu session (`STATELESS`). Lỗi 401 (chưa đăng nhập) và 403 (không đủ quyền) đều trả về JSON có lý do.

**Vì sao cần `token_version`?** JWT là "stateless": server không lưu token, nên Spring Security **không có cách thu hồi** một token trước khi nó hết hạn. Nếu đăng xuất chỉ là FE xóa token, thì ai còn giữ token cũ (VD copy vào Postman) vẫn gọi được API. Thêm 1 con số `token_version` vào mỗi user và vào token: đăng xuất thì tăng số này lên, token cũ mang số cũ nên bị từ chối.

- Ưu điểm: ít code (1 cột + 1 phép so sánh trong filter). Dùng lại được khi khóa tài khoản hoặc đổi mật khẩu.
- Nhược điểm: đăng xuất là văng khỏi **mọi thiết bị**.
- Cách "chuẩn" ngoài thực tế: access token ngắn hạn (5–15 phút) + refresh token lưu trong DB, đăng xuất thì xóa refresh token. Cách này phức tạp hơn nhiều, không cần cho bài này.

## 6. Cấu trúc code BE

```
com.kiettran.cuoikiweb
├── config/          SecurityConfig (phân quyền + CORS), DataInitializer (dữ liệu mẫu)
├── security/        JwtService (tạo/đọc token), JwtAuthFilter (đọc token ở mỗi request)
├── entity/          User, Role, LaundryService, PickupSlot, ServiceOrder, OrderItem, OrderHistory, OrderStatus
├── repository/      UserRepository, LaundryServiceRepository, PickupSlotRepository, ServiceOrderRepository
│                    (OrderItem, OrderHistory lưu kèm đơn nhờ cascade nên không cần repository riêng)
├── dto/             Request/Response dạng Java record (có validation)
├── service/         AuthService, UserService, CatalogService, SlotService, OrderService, StatsService
├── controller/      AuthController, UserController, CatalogController, SlotController,
│                    OrderController (khách), StaffOrderController, StatsController (nhân viên)
└── exception/       BadRequest, Unauthorized, Forbidden, NotFound, ConflictException, GlobalExceptionHandler
```

**Nguyên tắc để dễ thêm chức năng:**
1. Controller chỉ nhận request rồi gọi Service. **Mọi quy tắc nghiệp vụ nằm trong Service.**
2. Vi phạm quy tắc thì ném exception đúng loại, VD `throw new ConflictException("Lý do bằng tiếng Việt")` (400 BadRequest, 401 Unauthorized, 403 Forbidden, 404 NotFound, 409 Conflict). Handler chung tự trả JSON, FE chỉ việc hiện `message`.
3. Phân quyền theo URL **chỉ khai báo trong `SecurityConfig`**.
4. Giữ chỗ / trả chỗ của khung đều gọi qua `SlotService.reserve()` / `release()`. Đặt đơn, hủy đơn, đổi khung đều dùng lại 2 hàm này.
5. Trạng thái đơn và bước kế tiếp khai báo trong enum `OrderStatus`.
6. Không dùng kỹ thuật phức tạp: không MapStruct, không Specification, không phân trang. Entity chuyển sang DTO bằng hàm tĩnh `from()` viết tay.

## 7. Dữ liệu mẫu (tự tạo khi chạy lần đầu)

| Loại | Dữ liệu |
|---|---|
| Nhân viên | SĐT `0900000001` / mật khẩu `123456` |
| Khách hàng | SĐT `0911111111` / mật khẩu `123456` |
| Dịch vụ | Giặt thường (kg, 25.000đ, 24h), Giặt khô (cái, 50.000đ, 48h), Giặt chăn (cái, 80.000đ, 48h), Là quần áo (cái, 15.000đ, 12h) |
| Khung nhận đồ | 7 ngày tới, mỗi ngày 3 khung 08:00–10:00, 14:00–16:00, 18:00–20:00, mỗi khung tối đa 5 đơn |
