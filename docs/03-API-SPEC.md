# API Spec – Đề 18 (cho Front-end & Claude Design)

- **Base URL:** `http://localhost:8080/api`
- **Định dạng:** JSON (`Content-Type: application/json`)
- **CORS:** cho phép `http://localhost:5173` (Vite) và `http://localhost:3000`
- **Tiền:** số nguyên VNĐ (VD `25000`) · **Ngày:** `"2026-12-15"` · **Giờ:** `"08:00:00"` · **Thời điểm:** `"2026-12-14T20:15:30"`

## 0. Quy ước chung

### Xác thực
Sau khi đăng nhập, FE lưu `token` (VD trong `localStorage`) rồi gửi kèm ở **mọi request cần đăng nhập**:
```
Authorization: Bearer <token>
```
- Nhận **401** → token hết hạn hoặc đã đăng xuất: xóa token, chuyển về trang đăng nhập.
- Nhận **403** → đã đăng nhập nhưng không đủ quyền: hiện `message`.

### Định dạng lỗi (mọi API đều giống nhau)
```json
{
  "status": 400,
  "message": "Dữ liệu không hợp lệ",
  "errors": {
    "phone": "Số điện thoại phải gồm 10 chữ số, bắt đầu bằng 0",
    "password": "Mật khẩu phải có ít nhất 6 ký tự"
  },
  "timestamp": "2026-12-14T20:15:30"
}
```
- `errors` chỉ có khi lỗi kiểm tra form (400), dạng `tên trường → lý do`, dùng để hiện lỗi ngay dưới từng ô nhập.
- Lỗi nghiệp vụ không có `errors`, chỉ có `message`. VD: `"Khung giờ này đã đủ số đơn, vui lòng chọn khung khác"`.

| Mã | Ý nghĩa |
|---|---|
| 200 / 201 | Thành công / Tạo mới thành công |
| 400 | Dữ liệu gửi lên sai |
| 401 | Chưa đăng nhập / token không hợp lệ |
| 403 | Không có quyền |
| 404 | Không tìm thấy |
| 409 | Xung đột nghiệp vụ (trùng SĐT, trùng mã, khung đầy, sai bước trạng thái…) |

### Quyền
`Công khai` = không cần token · `Đăng nhập` = vai trò nào cũng được · `CUSTOMER` · `STAFF`

### Bảng tóm tắt

| # | Method | URL | Quyền | Mô tả |
|---|---|---|---|---|
| 1 | POST | `/auth/register` | Công khai | Đăng ký |
| 2 | POST | `/auth/login` | Công khai | Đăng nhập |
| 3 | POST | `/auth/logout` | Đăng nhập | Đăng xuất |
| 4 | GET | `/users/me` | Đăng nhập | Xem hồ sơ |
| 5 | PUT | `/users/me` | Đăng nhập | Sửa hồ sơ |
| 6 | GET | `/services` | Công khai | Bảng giá / tìm dịch vụ |
| 7 | POST | `/services` | STAFF | Thêm dịch vụ |
| 8 | PUT | `/services/{id}` | STAFF | Sửa dịch vụ |
| 9 | GET | `/slots` | Công khai | Danh sách khung nhận đồ |
| 10 | POST | `/slots` | STAFF | Tạo khung |
| 11 | PUT | `/slots/{id}` | STAFF | Sửa khung |
| 12 | DELETE | `/slots/{id}` | STAFF | Xóa khung (khi chưa có đơn) |
| 13 | POST | `/orders/estimate` | Công khai | Tính tiền tạm |
| 14 | POST | `/orders` | CUSTOMER | Đặt lịch nhận đồ |
| 15 | GET | `/orders/my` | CUSTOMER | Đơn của tôi |
| 16 | GET | `/orders/{id}` | Đăng nhập | Chi tiết đơn (khách chỉ xem được đơn của mình) |
| 17 | POST | `/orders/{id}/cancel` | CUSTOMER | Hủy đơn |
| 18 | GET | `/staff/orders` | STAFF | Lọc tất cả đơn |
| 19 | PUT | `/staff/orders/{id}/status` | STAFF | Chuyển trạng thái |
| 20 | GET | `/staff/stats` | STAFF | Thống kê theo năm |

---

## 1. Xác thực & hồ sơ

### 1.1 `POST /auth/register` – Đăng ký
```json
{ "phone": "0912345678", "password": "123456", "fullName": "Nguyễn Văn A", "address": "12 Lê Lợi, Q1" }
```
| Trường | Bắt buộc | Kiểm tra |
|---|---|---|
| phone | ✔ | 10 số, bắt đầu bằng 0 |
| password | ✔ | 6–50 ký tự |
| fullName | ✔ | ≤ 100 ký tự |
| address | | ≤ 255 ký tự |

**201** → trả về `User` (xem 1.4). **409** → `"Số điện thoại đã được đăng ký"`.

### 1.2 `POST /auth/login` – Đăng nhập
```json
{ "phone": "0912345678", "password": "123456" }
```
**200**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "user": { "id": 3, "phone": "0912345678", "fullName": "Nguyễn Văn A", "address": "12 Lê Lợi, Q1", "role": "CUSTOMER" }
}
```
**401** → `"Số điện thoại hoặc mật khẩu không đúng"`.
FE dựa vào `user.role` để chuyển sang giao diện khách (`CUSTOMER`) hoặc giao diện nhân viên (`STAFF`).

### 1.3 `POST /auth/logout` – Đăng xuất
Không có body. **200** → `{ "message": "Đã đăng xuất" }`. Sau đó dùng lại token cũ sẽ bị **401**. FE xóa token đã lưu.

### 1.4 `GET /users/me` – Hồ sơ của tôi
**200** → đối tượng `User`:
```json
{ "id": 3, "phone": "0912345678", "fullName": "Nguyễn Văn A", "address": "12 Lê Lợi, Q1", "role": "CUSTOMER", "createdAt": "2026-12-14T20:15:30" }
```
`createdAt` = ngày tạo tài khoản (FE hiện "Khách hàng từ 12/2026").

### 1.5 `PUT /users/me` – Sửa hồ sơ
```json
{ "fullName": "Nguyễn Văn A", "phone": "0912345678", "address": "34 Hai Bà Trưng, Q3" }
```
`phone` bắt buộc, 10 số bắt đầu bằng 0. **200** → `User` sau khi sửa.
**409** → `"Số điện thoại đã được tài khoản khác sử dụng"`. Đổi SĐT xong, lần sau đăng nhập bằng số mới (token đang dùng vẫn hợp lệ vì token lưu id).

---

## 2. Dịch vụ (bảng giá)

Đối tượng `Service`:
```json
{ "id": 1, "code": "GT01", "name": "Giặt thường", "category": "Giặt sấy", "unit": "kg", "unitPrice": 25000, "processingHours": 24, "active": true }
```

### 2.1 `GET /services?keyword=giặt&includeInactive=false&category=Giặt sấy`
| Tham số | Mặc định | Ý nghĩa |
|---|---|---|
| keyword | (trống) | Tìm theo tên, không phân biệt hoa thường |
| includeInactive | false | `true` = lấy cả dịch vụ đã ngừng (cho màn hình quản lý của nhân viên) |
| category | (trống) | Chỉ lấy dịch vụ thuộc nhóm này (khớp đúng tên nhóm) |

**200** → `Service[]`

### 2.2 `POST /services` (STAFF) – Thêm
```json
{ "code": "GK01", "name": "Giặt khô", "category": "Giặt khô & là", "unit": "cái", "unitPrice": 50000, "processingHours": 48, "active": true }
```
Kiểm tra: code, name, unit bắt buộc; unitPrice > 0; processingHours > 0; `category` không bắt buộc (≤ 50 ký tự).
**201** → `Service`. **409** → `"Mã dịch vụ đã tồn tại"`.

### 2.3 `PUT /services/{id}` (STAFF) – Sửa
Body giống 2.2. Muốn ngừng cung cấp thì gửi `"active": false`. **200** → `Service`.
Đổi giá **không ảnh hưởng đến các đơn đã đặt**.

---

## 3. Khung nhận đồ

Đối tượng `Slot`:
```json
{
  "id": 5, "date": "2026-12-15", "startTime": "08:00:00", "endTime": "10:00:00",
  "maxOrders": 5, "bookedCount": 2, "remaining": 3, "active": true, "available": true
}
```
`active = false` khi nhân viên đã **đóng khung**. `available = true` khi khung **đang mở, chưa qua giờ bắt đầu và còn chỗ**. FE dùng trường này để bật/tắt nút chọn khung.

### 3.1 `GET /slots?from=2026-12-15&to=2026-12-21`
`from` mặc định là hôm nay, `to` mặc định là from + 7 ngày. Sắp theo ngày, giờ. **200** → `Slot[]`

### 3.2 `POST /slots` (STAFF) – Tạo
```json
{ "date": "2026-12-15", "startTime": "08:00", "endTime": "10:00", "maxOrders": 5, "active": true }
```
`active` không bắt buộc (tạo mới: mặc định mở).
**201** → `Slot`. **400** → `"Giờ kết thúc phải sau giờ bắt đầu"` / `"Không thể tạo khung cho ngày đã qua"`.
**409** → `"Trùng giờ với khung 08:00 – 10:00 cùng ngày"`.

### 3.3 `PUT /slots/{id}` (STAFF) – Sửa
Body giống 3.2. Không gửi `active` thì giữ nguyên; gửi `"active": false` = **đóng khung** (khách vẫn thấy nhưng không đặt được).
**409** → `"Số đơn tối đa không được nhỏ hơn số đơn đã đặt (2)"` / trùng giờ như 3.2.

### 3.4 `DELETE /slots/{id}` (STAFF) – Xóa
**200** → `{ "message": "Đã xóa khung nhận đồ" }`. **409** → `"Khung đã có đơn đặt, không thể xóa"`.

---

## 4. Đơn dịch vụ – phía khách

Đối tượng `Order`:
```json
{
  "id": 12,
  "code": "DH000012",
  "status": "PENDING",
  "statusLabel": "Chờ nhận đồ",
  "nextStatus": "RECEIVED",
  "nextStatusLabel": "Đã nhận đồ",
  "customer": { "id": 3, "fullName": "Nguyễn Văn A", "phone": "0912345678" },
  "slot": { "id": 5, "date": "2026-12-15", "startTime": "08:00:00", "endTime": "10:00:00" },
  "pickupAddress": "12 Lê Lợi, Q1",
  "note": "Gọi trước 15 phút",
  "totalAmount": 222500,
  "createdAt": "2026-12-14T20:15:30",
  "completedAt": null,
  "items": [
    { "serviceId": 1, "serviceName": "Giặt thường", "unit": "kg", "unitPrice": 25000, "quantity": 2.5, "lineTotal": 62500 },
    { "serviceId": 3, "serviceName": "Giặt chăn", "unit": "cái", "unitPrice": 80000, "quantity": 2, "lineTotal": 160000 }
  ],
  "histories": [
    { "status": "PENDING", "statusLabel": "Chờ nhận đồ", "note": "Khách đặt lịch", "changedBy": "Nguyễn Văn A", "changedAt": "2026-12-14T20:15:30" }
  ]
}
```
- `unitPrice` trong `items` là **đơn giá lúc đặt**.
- `nextStatus` / `nextStatusLabel` là bước kế tiếp mà nhân viên được chuyển sang. Giá trị là `null` khi đơn đã kết thúc.

Danh sách trạng thái:

| status | statusLabel | Gợi ý màu |
|---|---|---|
| PENDING | Chờ nhận đồ | vàng |
| RECEIVED | Đã nhận đồ | xanh dương |
| PROCESSING | Đang xử lý | tím |
| READY | Sẵn sàng trả | xanh lá nhạt |
| COMPLETED | Hoàn thành | xanh lá |
| CANCELLED | Đã hủy | xám |

### 4.1 `POST /orders/estimate` – Tính tiền tạm (theo giá hiện hành)
```json
{ "items": [ { "serviceId": 1, "quantity": 2.5 }, { "serviceId": 3, "quantity": 2 } ] }
```
**200**
```json
{
  "items": [
    { "serviceId": 1, "serviceName": "Giặt thường", "unit": "kg", "unitPrice": 25000, "quantity": 2.5, "lineTotal": 62500 },
    { "serviceId": 3, "serviceName": "Giặt chăn", "unit": "cái", "unitPrice": 80000, "quantity": 2, "lineTotal": 160000 }
  ],
  "total": 222500
}
```

### 4.2 `POST /orders` (CUSTOMER) – Đặt lịch nhận đồ
```json
{
  "slotId": 5,
  "pickupAddress": "12 Lê Lợi, Q1",
  "note": "Gọi trước 15 phút",
  "items": [ { "serviceId": 1, "quantity": 2.5 }, { "serviceId": 3, "quantity": 2 } ]
}
```
| Trường | Kiểm tra |
|---|---|
| slotId | bắt buộc |
| pickupAddress | bắt buộc, ≤ 255 ký tự |
| note | ≤ 500 ký tự |
| items | ≥ 1 dòng; `quantity` > 0; không lặp `serviceId` |

**201** → `Order`. Các lỗi có thể gặp:

| Mã | message |
|---|---|
| 404 | `Không tìm thấy khung nhận đồ` / `Không tìm thấy dịch vụ` |
| 409 | `Khung giờ này đã đóng, vui lòng chọn khung khác` |
| 409 | `Khung giờ này đã qua, vui lòng chọn khung khác` |
| 409 | `Khung giờ này đã đủ số đơn, vui lòng chọn khung khác` |
| 409 | `Dịch vụ "Giặt khô" hiện đã ngừng cung cấp` |
| 400 | `Mỗi dịch vụ chỉ được chọn một lần trong đơn` |

### 4.3 `GET /orders/my` (CUSTOMER) – Đơn của tôi
Đơn mới nhất xếp trước. **200** → `Order[]` (đây cũng chính là "lịch sử sử dụng dịch vụ").

### 4.4 `GET /orders/{id}` – Chi tiết đơn
Khách xem đơn của người khác → **403** `"Bạn không có quyền xem đơn này"`. Nhân viên xem được mọi đơn.

### 4.5 `POST /orders/{id}/cancel` (CUSTOMER) – Hủy đơn
Body tùy chọn: `{ "reason": "Bận đột xuất" }`. **200** → `Order` (status = `CANCELLED`).
**409** → `"Chỉ được hủy đơn khi đơn đang ở trạng thái Chờ nhận đồ"`. FE chỉ hiện nút Hủy khi `status == "PENDING"`.

---

## 5. Phía nhân viên

### 5.1 `GET /staff/orders?date=&serviceId=&status=&code=` (STAFF) – Lọc đơn
Tham số nào cũng tùy chọn, kết hợp được với nhau:

| Tham số | VD | Ý nghĩa |
|---|---|---|
| date | `2026-12-15` | Ngày của khung nhận đồ |
| serviceId | `1` | Đơn có dùng dịch vụ này |
| status | `PENDING` | Trạng thái hiện tại |
| code | `DH0000` | Mã đơn có chứa chuỗi này |

**200** → `Order[]`, đơn mới nhất xếp trước.

### 5.2 `PUT /staff/orders/{id}/status` (STAFF) – Chuyển trạng thái
```json
{ "status": "RECEIVED", "note": "Đã nhận 2 túi đồ" }
```
Chỉ được chuyển sang **bước kế tiếp**: PENDING → RECEIVED → PROCESSING → READY → COMPLETED.
**200** → `Order`. **409** → `"Không thể chuyển từ \"Chờ nhận đồ\" sang \"Hoàn thành\". Bước tiếp theo hợp lệ: \"Đã nhận đồ\""`.
Gợi ý FE: hiện **1 nút** "Chuyển sang {nextStatusLabel}", ẩn nút khi `nextStatus == null`.

### 5.3 `GET /staff/stats?year=2026` (STAFF) – Thống kê
Chỉ tính đơn **Hoàn thành**, theo **tháng hoàn thành**. `year` mặc định là năm hiện tại.
```json
{
  "year": 2026,
  "totalCompletedOrders": 18,
  "totalRevenue": 4250000,
  "monthly": [
    { "month": 1, "completedOrders": 0, "revenue": 0 },
    { "month": 12, "completedOrders": 18, "revenue": 4250000 }
  ],
  "quantityByUnit": { "kg": 42.5, "cái": 31 },
  "topServices": [
    { "serviceId": 1, "serviceName": "Giặt thường", "unit": "kg", "orderCount": 12, "totalQuantity": 30.5, "revenue": 762500 }
  ]
}
```
- `monthly` luôn đủ 12 phần tử (tháng 1 → 12), FE dùng để vẽ biểu đồ cột.
- `topServices` có tối đa 5 phần tử, xếp theo `orderCount` giảm dần.

---

## 6. Danh sách màn hình (dùng làm brief cho Claude Design)

**Bối cảnh:** website của một cửa hàng giặt là. Khách đặt lịch để nhân viên đến nhận đồ tận nhà, rồi theo dõi tiến độ xử lý. Nhân viên quản lý bảng giá, khung giờ nhận đồ và xử lý đơn. Giao diện tiếng Việt, gọn, sáng, dùng tốt trên điện thoại.

### Chung
| # | Màn hình | Nội dung chính | API |
|---|---|---|---|
| C1 | Đăng nhập | SĐT, mật khẩu, link sang Đăng ký, chỗ hiện lỗi | 2 |
| C2 | Đăng ký | SĐT, mật khẩu, họ tên, địa chỉ; lỗi hiện dưới từng ô | 1 |
| C3 | Thanh menu | Menu khác nhau theo vai trò, tên người dùng, nút Đăng xuất | 3, 4 |
| C4 | Hồ sơ cá nhân | Xem/sửa họ tên, địa chỉ; SĐT chỉ đọc | 4, 5 |

### Khách hàng
| # | Màn hình | Nội dung chính | API |
|---|---|---|---|
| K1 | Bảng giá | Ô tìm kiếm; danh sách dịch vụ (tên, đơn vị, đơn giá, thời gian xử lý); ô nhập số lượng ở mỗi dịch vụ; **tổng tạm tính** luôn hiển thị; nút "Đặt lịch" | 6, 13 |
| K2 | Đặt lịch (3 bước) | ① Xác nhận dịch vụ + số lượng ② Chọn khung: lịch theo ngày, mỗi khung hiện giờ + "còn X chỗ", khung đầy/đã qua thì làm mờ ③ Địa chỉ (điền sẵn từ hồ sơ), ghi chú, tóm tắt tiền → nút Xác nhận | 6, 9, 13, 14 |
| K3 | Đặt thành công | Mã đơn, khung giờ, tổng tiền, link xem đơn | 14 |
| K4 | Đơn của tôi | Danh sách thẻ đơn: mã, ngày nhận, tổng tiền, badge trạng thái | 15 |
| K5 | Chi tiết đơn | Thông tin đơn, bảng dịch vụ (đơn giá lúc đặt), **dòng thời gian lịch sử xử lý**, nút Hủy (chỉ khi đơn Chờ nhận đồ, có hộp xác nhận + ô lý do) | 16, 17 |

### Nhân viên
| # | Màn hình | Nội dung chính | API |
|---|---|---|---|
| N1 | Quản lý dịch vụ | Bảng dịch vụ (gồm cả dịch vụ đã ngừng), nút Thêm; form thêm/sửa dạng hộp thoại; công tắc Đang cung cấp | 6, 7, 8 |
| N2 | Khung nhận đồ | Chọn khoảng ngày; bảng khung (ngày, giờ, tối đa, đã đặt, còn lại); thêm/sửa/xóa | 9–12 |
| N3 | Quản lý đơn | Bộ lọc (ngày, dịch vụ, trạng thái, mã đơn); bảng đơn; mỗi dòng có nút "Chuyển sang …" | 18, 19 |
| N4 | Chi tiết đơn (nhân viên) | Như K5, thêm thông tin khách + ô ghi chú + nút chuyển bước | 16, 19 |
| N5 | Thống kê | Chọn năm; 2 thẻ số (đơn hoàn thành, doanh thu); biểu đồ cột doanh thu 12 tháng; tổng số lượng theo đơn vị; bảng Top 5 dịch vụ | 20 |

**Lưu ý cho FE:**
- Form tự kiểm tra trước khi gửi, **và vẫn phải hiện `message` / `errors` server trả về** (đề bắt buộc hiển thị lý do khi thao tác bị từ chối).
- Menu ẩn theo `role` chỉ để giao diện gọn. Server vẫn tự chặn quyền.
- Gom việc gọi API vào 1 file `api.js` (dùng axios): tự gắn header `Authorization`, gặp 401 thì đăng xuất.

**Tài khoản thử:** Nhân viên `0900000001` / `123456` · Khách `0911111111` / `123456`
