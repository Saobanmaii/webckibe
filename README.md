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

## Thử API

Mở file `api-test.http` trong IntelliJ, chạy lần lượt **từ trên xuống**. Token sau khi đăng nhập được tự lưu cho các request sau.

## Tài liệu

| File | Nội dung |
|---|---|
| `docs/01-KE-HOACH.md` | Kế hoạch, lộ trình học BE + FE, bài luyện mở rộng |
| `docs/02-THIET-KE.md` | Quy tắc nghiệp vụ R1–R23, cơ sở dữ liệu, luồng trạng thái, bảo mật |
| `docs/03-API-SPEC.md` | Toàn bộ API cho FE + danh sách màn hình |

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
