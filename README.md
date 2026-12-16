# Đề 18 – Website quản lý dịch vụ giặt là và đặt lịch nhận trả đồ (Back-end)

Spring Boot 4 · Java 17 · MySQL 8 · Spring Security + JWT

## Chạy dự án

1. Cài **JDK 17** và **MySQL 8**, bật MySQL lên.
2. Mở `src/main/resources/application.properties`, sửa mật khẩu MySQL của máy mình:
   ```properties
   spring.datasource.password=${DB_PASSWORD:123456}   # đổi 123456 thành mật khẩu root của bạn
   ```
   Database `giat_la` **tự được tạo**, các bảng cũng tự tạo khi chạy (`ddl-auto=update`).
3. Chạy app:
   - IntelliJ: mở `CuoikiWebApplication.java` → bấm ▶
   - hoặc dòng lệnh: `gradlew.bat bootRun` (Windows) / `./gradlew bootRun`
4. Thấy dòng `Started CuoikiWebApplication` là xong, API chạy ở `http://localhost:8080/api`.

Lần chạy đầu app tự tạo dữ liệu mẫu:

| Loại | Dữ liệu |
|---|---|
| Nhân viên | `0900000001` / `123456` |
| Khách hàng | `0911111111` / `123456` |
| Dịch vụ | Giặt thường, Giặt khô, Giặt chăn, Là quần áo |
| Khung nhận đồ | 7 ngày tới, mỗi ngày 3 khung (8–10h, 14–16h, 18–20h), mỗi khung 5 đơn |

## Nạp dữ liệu mẫu đầy đủ (nên làm để demo)

File `database/giat_la.sql` có sẵn 10 tài khoản, 10 dịch vụ chia nhóm, khung nhận đồ và ~70 đơn đủ mọi trạng thái (thống kê có số liệu cả 12 tháng).

```bash
mysql -u root -p < database/giat_la.sql
```
- Lệnh này tạo DB `giat_la` và **ghi đè** các bảng trong đó (dữ liệu cũ trong `giat_la` sẽ mất).
- Hoặc mở MySQL Workbench → File → Open SQL Script → chọn file → bấm ⚡ chạy.
- Mật khẩu mọi tài khoản mẫu: `123456`. Nhân viên `0900000001`, khách `0911111111` và `0912000001` → `0912000008`.
- Khung nhận đồ trong file là theo ngày lúc xuất file. Khung nào đã qua ngày thì khách không đặt được → vào trang nhân viên **Khung nhận đồ** tạo thêm khung mới.

## Thử API

Mở file `api-test.http` trong IntelliJ, chạy lần lượt **từ trên xuống**. Token sau khi đăng nhập được tự lưu cho các request sau.

## Tài liệu

| File | Nội dung |
|---|---|
| `docs/01-KE-HOACH.md` | Kế hoạch, lộ trình học BE + FE, bài luyện mở rộng |
| `docs/02-THIET-KE.md` | Quy tắc nghiệp vụ R1–R23, cơ sở dữ liệu, luồng trạng thái, bảo mật |
| `docs/03-API-SPEC.md` | Toàn bộ API cho FE + danh sách màn hình |
| `docs/04-BAO-CAO.md` | Bố cục báo cáo cuối kỳ (khung chương, bảng, ERD, bài toán chính, test case) |

## Cấu trúc code

```
src/main/java/com/kiettran/cuoikiweb
├── config/       SecurityConfig (phân quyền theo URL, CORS, BCrypt), DataInitializer (dữ liệu mẫu)
├── security/     JwtService (tạo/đọc token), JwtAuthFilter (đọc token ở mỗi request)
├── entity/       Các bảng trong DB
├── repository/   Truy vấn DB
├── dto/          Dữ liệu vào/ra API (có kiểm tra dữ liệu)
├── service/      Quy tắc nghiệp vụ  ← đọc kỹ nhất
├── controller/   Nhận request → gọi service
└── exception/    Trả lỗi dạng JSON có lý do
```

**Đọc theo luồng 1 request**, VD đặt đơn:
`OrderController.create` → `OrderService.createOrder` → `SlotService.reserve` → `PickupSlotRepository.reserve` → DB.

## Gặp lỗi?

| Lỗi | Cách sửa |
|---|---|
| `Access denied for user 'root'` | Sai mật khẩu MySQL ở bước 2 |
| `Communications link failure` | MySQL chưa bật |
| `Port 8080 was already in use` | Đang có app khác chạy cổng 8080, tắt nó đi |
| `contextLoads` lỗi khi chạy `gradlew build` | Test cần MySQL đang chạy; dùng `gradlew bootRun` hoặc `gradlew build -x test` |

## Chạy FE

Front-end nằm trong thư mục `fe-full/` (Vite + React, JavaScript). Cần cài **Node.js 20+**.

1. Chạy BE trước (mục "Chạy dự án" ở trên), để API ở `http://localhost:8080/api`.
2. Mở terminal thứ hai:
   ```bash
   cd fe-full
   npm install      # chỉ cần lần đầu
   npm run dev
   ```
3. Mở `http://localhost:5173`. Phải đúng cổng 5173, vì BE chỉ cho phép (CORS) `localhost:5173` và `localhost:3000`.
4. Đăng nhập thử: Nhân viên `0900000001` / `123456` · Khách `0911111111` / `123456`.

Đóng gói: `npm run build` tạo thư mục `fe-full/dist`.

### Cấu trúc FE

```
fe-full/src
├── main.jsx          Điểm bắt đầu: nạp CSS + render <App />
├── App.jsx           Khai báo tất cả URL + ai được vào (ProtectedRoute)
├── api.js            axios: baseURL, tự gắn token, gặp 401 thì đăng xuất
├── AuthContext.jsx   Lưu user/token đang đăng nhập (localStorage), login/logout
├── utils.js          Định dạng tiền (25.000₫), ngày (dd/MM/yyyy), giỏ dịch vụ
├── index.css         CSS bố cục + màu 6 trạng thái đơn
├── styles/           CSS của bản thiết kế FreshFold (tokens.css, bundle.css)
├── components/       Layout, Header, Footer, StaffNav, ProtectedRoute, Field, StatusBadge, Timeline, Icons, Logo
└── pages/            Mỗi màn hình 1 file
```

| URL | Ai vào | File |
|---|---|---|
| `/` | Công khai | `Home.jsx` (trang chủ; nhân viên tự chuyển sang `/staff`) |
| `/login`, `/register` | Công khai | `Login.jsx`, `Register.jsx` |
| `/profile` | Đã đăng nhập | `Profile.jsx` (khách có thêm Lịch sử dịch vụ) |
| `/services` | Công khai | `Services.jsx` (bảng giá + tạm tính) |
| `/booking`, `/booking/success/:id` | Khách | `Booking.jsx`, `BookingSuccess.jsx` |
| `/orders`, `/orders/:id` | Khách | `MyOrders.jsx` (danh sách + chi tiết cạnh nhau, có Hủy) |
| `/staff` | Nhân viên | `StaffOverview.jsx` (tổng quan: khung hôm nay, đơn cần xử lý) |
| `/staff/orders` | Nhân viên | `StaffOrders.jsx` (lọc + chuyển trạng thái) |
| `/staff/slots` | Nhân viên | `StaffSlots.jsx` |
| `/staff/services` | Nhân viên | `StaffServices.jsx` |
| `/staff/stats` | Nhân viên | `StaffStats.jsx` (biểu đồ recharts) |
