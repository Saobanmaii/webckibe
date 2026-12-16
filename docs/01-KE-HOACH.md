# Kế hoạch thực hiện – Đề 18: Website quản lý dịch vụ giặt là và đặt lịch nhận trả đồ

> Mục tiêu: code **đúng và đủ** yêu cầu đề, **đơn giản, dễ đọc**, để cả nhóm hiểu được và
> **dễ thêm chức năng** khi thầy ra yêu cầu mở rộng (20 phút tại phòng thi).

## 1. Công nghệ đã chốt

| Phần | Lựa chọn | Ghi chú |
|---|---|---|
| Back-end | Spring Boot 4 (Java 17, Gradle) | Spring Web MVC, Spring Data JPA, Spring Security, Validation |
| Xác thực | **JWT** (thư viện `jjwt`) + mật khẩu băm **BCrypt** | Đăng xuất = vô hiệu token cũ (xem `02-THIET-KE.md`) |
| CSDL | MySQL 8 | Bảng tự tạo bằng `ddl-auto=update` |
| Thiết kế giao diện | Claude Design | Dựa theo danh sách màn hình ở `03-API-SPEC.md` mục 6 |
| Front-end | React (Vite) + React Router + axios | Gọi API theo `03-API-SPEC.md` |
| Kiểm thử API | File `api-test.http` (chạy trong IntelliJ) | Dùng cho phần kiểm thử của báo cáo |

**Vai trò:** `CUSTOMER` (Khách hàng – tự đăng ký) và `STAFF` (Nhân viên – tạo sẵn trong dữ liệu mẫu).
`ADMIN` **chưa làm**: để dành làm bài luyện mở rộng (năm ngoái thầy đã ra yêu cầu này). Code đã chuẩn bị sẵn để thêm nhanh.

## 2. Các file tài liệu

| File | Nội dung |
|---|---|
| `01-KE-HOACH.md` | Kế hoạch, tiến độ, lộ trình học BE + FE, bài luyện mở rộng |
| `02-THIET-KE.md` | Quy tắc nghiệp vụ, CSDL, luồng trạng thái, bảo mật, cấu trúc code BE |
| `03-API-SPEC.md` | Toàn bộ API (URL, quyền, request, response, lỗi) + danh sách màn hình để làm Claude Design |

## 3. Tiến độ

### Tối nay 14/12 (hạn gửi base project: 1h sáng)

| Bước | Việc | Kết quả kiểm tra được |
|---|---|---|
| 0 | Đọc đề, chốt công nghệ | ✅ xong |
| 1 | Viết 3 file tài liệu → gửi bạn `03-API-SPEC.md` (mục 6) để làm giao diện trên Claude Design | 3 file trong `docs/` |
| 2 | Cấu hình `application.properties`, dependency, **Entity + Repository** | Chạy app → MySQL tự tạo đủ 6 bảng |
| 3 | **Bảo mật**: JWT, đăng ký, đăng nhập, đăng xuất, `GET /api/users/me`, xử lý lỗi chung | Có token → 200; không token → 401; đăng xuất xong token cũ → 401 |
| 4 | **Nghiệp vụ**: dịch vụ, khung nhận đồ, đặt đơn, hủy, chuyển trạng thái, thống kê | Chạy hết `api-test.http`, kết quả đúng như mong đợi |
| 5 | Dữ liệu mẫu, README hướng dẫn chạy, đẩy lên GitHub, gửi nhóm | Bạn clone về chạy được |

### Các ngày sau

| Ngày | Việc |
|---|---|
| 15/12 | Nhận thiết kế từ Claude Design → **code FE React**: khung dự án, đăng nhập/đăng ký, bảng giá, đặt lịch, đơn của tôi |
| 16/12 | FE phía nhân viên (dịch vụ, khung, đơn, thống kê). Ghép FE–BE, sửa lỗi. Viết báo cáo (20–25 trang) + chụp ảnh kiểm thử. **Luyện bài mở rộng** (mục 6) |
| 16/12 tối | Xuất PDF báo cáo, gửi lớp trưởng. Tự trả lời được bộ câu hỏi vấn đáp |
| 17/12 | Thi: mang laptop, **chạy sẵn MySQL + BE + FE trước khi vào phòng** |

### Kế hoạch code BE (từng bước nhỏ, xong bước nào review + chạy thử bước đó)

> Nhánh `be-full` đã code xong toàn bộ các bước dưới đây và đã chạy thử đủ các luồng (xem `api-test.http`).

| Bước | Làm gì | File | Kiểm tra bằng cách | Học được gì |
|---|---|---|---|---|
| ✅ 0 | Cấu hình + 4 entity đầu | `application.properties`, `Role`, `User`, `LaundryService`, `PickupSlot` | – | `@Entity`, `@Column`, enum |
| ✅ 1 | 4 entity còn lại | `OrderStatus`, `ServiceOrder`, `OrderItem`, `OrderHistory` | Chạy app → MySQL tự tạo **6 bảng** | `@ManyToOne`, `@OneToMany`, `cascade`, enum có hàm `next()` |
| ✅ 2 | Repository | 4 interface `...Repository` | Biên dịch được | Đặt tên hàm để Spring tự sinh query, `@Query`, `@Modifying` (giữ chỗ khung) |
| ✅ 3 | Xử lý lỗi chung | 5 exception (`BadRequestException`, `NotFoundException`, `ConflictException`…), `ApiError`, `GlobalExceptionHandler` | Biên dịch được | `@RestControllerAdvice`, cách trả lỗi có lý do |
| ✅ 4 | Bảo mật JWT | `JwtService`, `JwtAuthFilter`, `SecurityConfig` | Gọi API không có token → **401 dạng JSON** | Tạo/đọc JWT, filter, phân quyền theo URL, CORS, BCrypt |
| ✅ 5 | Đăng ký, đăng nhập, đăng xuất, hồ sơ | DTO auth/user, `AuthService`, `UserService`, 2 controller, `DataInitializer` (tài khoản mẫu), `api-test.http` | Đăng ký → đăng nhập lấy token → `/me` → đăng xuất → token cũ **401** | DTO + validation, luồng Controller → Service → Repository |
| ✅ 6 | Dịch vụ (bảng giá) | DTO, `CatalogService`, `CatalogController` | Khách thêm dịch vụ → **403**; nhân viên thêm được | CRUD trọn vẹn, kiểm tra trùng mã |
| ✅ 7 | Khung nhận đồ | DTO, `SlotService`, `SlotController` | Tạo khung với giờ sai → 400 kèm lý do | Kiểm tra ngày giờ, `reserve()` / `release()` |
| ✅ 8 | Đơn – phía khách | DTO, `OrderService` (phần khách), `OrderController` | Tính tiền tạm, đặt đơn, đặt khung đầy → 409, hủy đơn → khung được trả chỗ | `@Transactional`, lưu đơn giá lúc đặt, kiểm tra chủ đơn |
| ✅ 9 | Đơn – phía nhân viên | Thêm vào `OrderService`, `StaffOrderController` | Chuyển nhảy bước → 409; chuyển đúng từng bước → Hoàn thành | Luồng trạng thái, lưu lịch sử |
| ✅ 10 | Thống kê | DTO, `StatsService`, `StatsController` | Hoàn thành vài đơn → xem doanh thu, top 5 | Vòng lặp cộng dồn, sắp xếp top 5 |
| ✅ 11 | Hoàn thiện | Dữ liệu mẫu đầy đủ, `README.md`, đọc lại toàn bộ, commit lên GitHub | Bạn clone về chạy được | – |

Bước 4, 5 và 8 là quan trọng nhất, cần đọc kỹ.

## 4. Lộ trình học Back-end (đọc code theo đúng thứ tự này)

1. **Cấu trúc tầng**: `controller` (nhận request) → `service` (quy tắc nghiệp vụ) → `repository` (truy vấn DB) → `entity` (bảng).
2. **Entity & JPA**: `@Entity`, `@Id`, `@ManyToOne`, `@OneToMany`, enum lưu dạng chuỗi.
3. **DTO + Validation**: vì sao không trả thẳng entity ra API; `@NotBlank`, `@Pattern`, `@Positive`, `@Valid`.
4. **Xử lý lỗi chung**: các exception riêng theo mã lỗi + `@RestControllerAdvice` → mọi lỗi trả cùng 1 dạng JSON có lý do.
5. **Bảo mật**:
   - Đăng ký: băm mật khẩu bằng `BCryptPasswordEncoder`.
   - Đăng nhập: kiểm tra mật khẩu → tạo JWT.
   - `JwtAuthFilter`: mỗi request đọc header `Authorization: Bearer ...` → biết ai đang gọi.
   - `SecurityConfig`: URL nào cần đăng nhập, URL nào chỉ `STAFF` được gọi.
   - Đăng xuất: tăng `tokenVersion` → token cũ hết hiệu lực.
6. **Một CRUD đơn giản**: dịch vụ (`CatalogService`).
7. **Nghiệp vụ chính**: đặt đơn (`OrderService.createOrder`) – kiểm tra khung, lưu đơn giá lúc đặt, giữ chỗ khung trong `@Transactional`.
8. **Luồng trạng thái**: `OrderStatus.next()` – chỉ được chuyển sang bước kế tiếp.
9. **Thống kê**: `StatsService` – lấy đơn hoàn thành rồi dùng vòng lặp cộng dồn theo tháng / dịch vụ.

## 5. Lộ trình học Front-end (React, từ con số 0)

Học đến đâu áp dụng luôn vào màn hình tương ứng. Mỗi mục chỉ cần nắm phần dưới đây là đủ làm bài.

| # | Kiến thức | Cần hiểu được | Áp dụng vào |
|---|---|---|---|
| 1 | **JS cần thiết** | `const/let`, arrow function, destructuring `{a, b} = obj`, spread `...`, `map/filter/reduce`, `async/await`, `try/catch` | Mọi nơi |
| 2 | **Tạo dự án Vite** | `npm create vite@latest`, `npm install`, `npm run dev`, cấu trúc `src/`, `main.jsx`, `App.jsx` | Khung dự án |
| 3 | **Component + JSX + props** | Component là 1 hàm trả về giao diện; truyền dữ liệu qua props; `{}` trong JSX; render danh sách bằng `map` + `key`; hiển thị có điều kiện `cond && <X/>` | Thẻ dịch vụ, dòng đơn, badge trạng thái |
| 4 | **`useState`** | State thay đổi → giao diện vẽ lại; form điều khiển (`value` + `onChange`) | Form đăng nhập, đăng ký, đặt lịch |
| 5 | **`useEffect`** | Gọi API khi trang vừa mở; mảng phụ thuộc `[]`, `[keyword]` | Tải bảng giá, danh sách đơn |
| 6 | **Gọi API bằng axios** | Tạo 1 file `api.js`: `baseURL`, **interceptor tự gắn token**, gặp 401 thì xóa token và về trang đăng nhập; đọc `error.response.data.message` / `errors` để hiện lý do | Toàn bộ |
| 7 | **React Router** | `BrowserRouter`, `Routes`, `Route`, `Link`, `useNavigate`, `useParams` (lấy `id` đơn trên URL) | Điều hướng giữa các trang |
| 8 | **Đăng nhập & phân quyền ở FE** | Lưu `token` + `user` vào `localStorage`; **Context** (`AuthContext`) để mọi trang biết ai đang đăng nhập; component `ProtectedRoute` chặn trang theo `role` | Menu theo vai trò, chặn trang nhân viên |
| 9 | **Form & hiển thị lỗi** | Kiểm tra trước khi gửi (bắt buộc, độ dài, SĐT); hiện lỗi dưới từng ô từ `errors` của server; hiện `message` khi bị từ chối | Mọi form |
| 10 | **Biểu đồ** (cuối cùng) | Dùng thư viện `recharts`: `BarChart` với dữ liệu `monthly` | Trang thống kê |

**Câu hỏi FE thầy dễ hỏi:** state khác props thế nào? `useEffect` chạy khi nào? Token lưu ở đâu, gửi lên bằng cách nào? Ẩn menu ở FE có đủ bảo mật không (không, vì server vẫn phải tự kiểm tra)? CORS là gì, vì sao FE `localhost:5173` gọi được BE `localhost:8080`?

## 6. Bài luyện mở rộng (làm thử trước ngày thi, mỗi bài ≤ 20 phút, cả BE + FE)

| # | Yêu cầu có thể gặp | Sửa ở đâu (BE) |
|---|---|---|
| 1 | **Thêm vai trò ADMIN**: tạo tài khoản nhân viên, khóa/mở khóa tài khoản | `Role`, `User.enabled`, `SecurityConfig`, `AdminController` mới, `DataInitializer` |
| 2 | **Đổi khung nhận đồ** khi đơn chưa nhận | `OrderService` (dùng lại `SlotService.reserve/release`) |
| 3 | **Nhân viên từ chối/hủy đơn kèm lý do** | `OrderStatus`, `StaffOrderController`, `OrderService` |
| 4 | **Nhập khối lượng thực tế** khi nhận đồ, tính lại tiền theo đơn giá đã lưu | `OrderItem`, `OrderService.updateStatus` |
| 5 | **Ngày trả dự kiến + danh sách đơn trễ** | `ServiceOrder`, `OrderService`, thêm 1 API lọc |
| 6 | **Đánh giá sau khi hoàn thành** (1–5 sao, mỗi đơn 1 lần) | Entity `Review` mới + repository + API |
| 7 | **Thêm thống kê** (tỷ lệ hủy, doanh thu theo dịch vụ…) | `StatsService` (thêm 1 phép tính stream) |

## 7. Checklist đối chiếu yêu cầu chung của thầy

- [ ] Đăng ký / đăng nhập / đăng xuất; sau khi đăng xuất, token cũ bị từ chối (401)
- [ ] Mật khẩu băm BCrypt, API không bao giờ trả mật khẩu ra ngoài
- [ ] ≥ 2 vai trò; tài khoản tự đăng ký luôn là `CUSTOMER`
- [ ] Server kiểm tra quyền thao tác (STAFF) và quyền xem dữ liệu cá nhân (khách chỉ xem đơn của mình)
- [ ] API kiểm tra dữ liệu vào, trả lỗi có **lý do rõ ràng**; FE hiển thị lý do đó
- [ ] Đủ 7 nhóm chức năng của Đề 18 (xem `02-THIET-KE.md` mục 2)
- [ ] Báo cáo PDF 20–25 trang: tên đề, họ tên + MSSV, phân công, thiết kế, kỹ thuật, triển khai, kết quả, kiểm thử
