# Điều chỉnh bản thiết kế cho khớp Đề + API

**Nguyên tắc:** Đề bài và `docs/03-API-SPEC.md` THẮNG thiết kế. Thiết kế chỉ dùng để lấy **bố cục, màu, font, class CSS**.
Tính năng nào thiết kế có mà API không có → BỎ. Đề yêu cầu mà thiết kế thiếu → TỰ LÀM cùng phong cách.

## Áp dụng cho mọi màn hình
- Mã đơn theo BE: `DH000012` (không phải `FF-2418`).
- Trạng thái theo BE (6 cái, không phải 4): PENDING Chờ nhận đồ · RECEIVED Đã nhận đồ · PROCESSING Đang xử lý · READY Sẵn sàng trả · COMPLETED Hoàn thành · CANCELLED Đã hủy. Hiển thị bằng `statusLabel` server trả về.
- Tên người dùng ở Header lấy từ user đang đăng nhập (không viết cứng "Nguyễn Minh Anh").
- Bỏ hết dữ liệu giả, lấy từ API.

## Thiếu trong thiết kế → phải tự làm
| Màn hình | Ghi chú |
|---|---|
| Đăng nhập | SĐT + mật khẩu, hiện `message` khi sai. Đăng nhập xong: CUSTOMER → Bảng giá, STAFF → Đơn hàng (nhân viên) |
| Đăng ký | SĐT, mật khẩu, họ tên, địa chỉ; lỗi `errors` hiện dưới từng ô |
| Thống kê (nhân viên) | Làm lại theo API 5.3 (xem dưới) |

## Từng màn hình
### Main.dc.html (trang chủ quảng cáo)
Không bắt buộc. Làm bản rút gọn (1 khối giới thiệu + nút "Xem bảng giá" / "Đăng nhập") hoặc bỏ, cho `/` chuyển thẳng sang Bảng giá.

### Header.dc.html
Menu theo role. Khách: Bảng giá · Đặt lịch · Đơn của tôi · Tài khoản · Đăng xuất. Chưa đăng nhập: Bảng giá · Đăng nhập · Đăng ký.

### Services.dc.html (Bảng giá – K1)
- BỎ chip nhóm (Giặt sấy gấp / Giặt khô…) — BE không có "nhóm". Chỉ giữ ô tìm kiếm (gọi `GET /services?keyword=`).
- BỎ quy tắc "tối thiểu 3 kg" — BE không có.
- Cột: tên + mã, đơn vị, thời gian (`processingHours` giờ), giá. Số lượng: cho nhập số thập phân với đơn vị kg (VD 2.5), bước 0.5; đơn vị khác bước 1.
- Tổng tạm tính lấy từ `POST /orders/estimate`, không tự tính ở FE.
- Nút "Tiếp tục đặt lịch" mang danh sách đã chọn sang trang Đặt lịch.

### Booking.dc.html (Đặt lịch – K2, K3)
- BỎ danh sách nhiều địa chỉ (Nhà riêng / Văn phòng) — BE chỉ có 1 địa chỉ. Thay bằng 1 ô nhập `pickupAddress`, điền sẵn từ hồ sơ, sửa được.
- BỎ "phụ thu" (tẩy vết bẩn, bột giặt miễn phí…) và nút ± kg viết cứng — dịch vụ là danh sách chọn từ Bảng giá (từ API), sửa được số lượng.
- Ngày + khung giờ lấy từ `GET /slots`. Khung `available == false` thì làm mờ, không chọn được. Hiện "còn X chỗ" từ `remaining`.
- BỎ "giữ khung 10 phút", "trả đồ trước …", "nhận tin nhắn khi tài xế đến" — BE không có.
- Ô ghi chú → `note` (≤ 500 ký tự).
- Xác nhận → `POST /orders`. Lỗi 409 (khung đầy / đã qua / dịch vụ ngừng) hiện `message` ngay trên nút.
- Màn thành công: mã đơn `code`, khung giờ, tổng tiền, badge "Chờ nhận đồ", nút "Xem đơn".

### Orders.dc.html (Đơn của tôi + chi tiết – K4, K5)
- Danh sách từ `GET /orders/my`. Giữ 2 tab "Đang thực hiện / Đã xong" (lọc ở FE: Đã xong = COMPLETED hoặc CANCELLED).
- Dòng thời gian: vẽ từ mảng `histories` thật (statusLabel, note, changedBy, changedAt) — KHÔNG dùng 4 bước cố định của thiết kế.
- Bảng dịch vụ: `items` (đơn giá lúc đặt × số lượng = lineTotal), tổng `totalAmount`.
- Hủy: chỉ hiện khi `status == "PENDING"`. Hộp xác nhận có thêm ô **lý do** (`reason`) → `POST /orders/{id}/cancel`.
- BỎ ô "Thanh toán: khi nhận đồ".

### Account.dc.html (Hồ sơ – C4)
- CHỈ có: Họ tên (sửa được), Địa chỉ (sửa được), SĐT (chỉ đọc). Lưu → `PUT /users/me`.
- BỎ email, SĐT phụ, nhiều địa chỉ, "mặc định", "Khách hàng từ 03/2026".
- Bảng "Lịch sử dịch vụ": lấy từ `GET /orders/my` (hoặc bỏ, vì đã có trang Đơn của tôi).

### StaffNav.dc.html
Menu nhân viên: Đơn hàng · Khung nhận đồ · Dịch vụ · Thống kê · Đăng xuất.

### Staff.dc.html (Tổng quan → đổi thành THỐNG KÊ – N5)
API 5.3 chỉ có số liệu theo NĂM/THÁNG. Làm lại:
- Chọn **năm** (không phải tháng).
- 2 thẻ: Đơn hoàn thành (`totalCompletedOrders`), Doanh thu (`totalRevenue`).
- Biểu đồ cột doanh thu **12 tháng** (`monthly`) — dùng recharts.
- Tổng số lượng theo đơn vị (`quantityByUnit`, VD "42,5 kg · 31 cái").
- Bảng Top 5 dịch vụ (`topServices`: tên, số đơn, tổng số lượng, doanh thu).
- BỎ: doanh thu theo ngày, % so với tháng trước, "Xuất báo cáo", "Khung giờ hôm nay", "Đơn cần xử lý", lời chào theo ca.

### StaffOrders.dc.html (Quản lý đơn – N3, N4)
- Bộ lọc theo API 5.1: mã đơn (`code`), ngày (`date`), dịch vụ (`serviceId`), trạng thái (`status`). Ô tìm chỉ ghi "Mã đơn" — BE KHÔNG tìm theo tên/SĐT khách.
- Chuyển trạng thái: chỉ **1 nút** "Chuyển sang {nextStatusLabel}" + ô ghi chú → `PUT /staff/orders/{id}/status`. Ẩn khi `nextStatus == null`. KHÔNG cho chọn nhảy bước.
- Chi tiết: thông tin khách (tên, SĐT), địa chỉ, khung giờ, items, dòng thời gian `histories`.

### StaffServices.dc.html (Quản lý dịch vụ – N1)
- Danh sách `GET /services?includeInactive=true`.
- Form: mã, tên, đơn vị, giá, thời gian (giờ), công tắc đang cung cấp (`active`). BỎ ô "Nhóm".
- Lỗi 409 "Mã dịch vụ đã tồn tại" / lỗi `errors` hiện trong form.

### StaffSlots.dc.html (Khung nhận đồ – N2)
- Khớp API, giữ. Thêm chọn khoảng ngày (from/to). Cột: ngày, giờ, tối đa, đã đặt, còn lại.
- Xóa/sửa lỗi 409 (đã có đơn / tối đa < đã đặt) → hiện `message`.
