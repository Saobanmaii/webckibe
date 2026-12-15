package com.kiettran.cuoikiweb.entity;

/**
 * Trạng thái đơn dịch vụ (xem sơ đồ trong docs/02-THIET-KE.md mục 3).
 *
 * PENDING → RECEIVED → PROCESSING → READY → COMPLETED
 * PENDING → CANCELLED (khách hủy)
 *
 * Trong database chỉ lưu chữ "PENDING", "RECEIVED"...
 * Còn label (tiếng Việt) chỉ dùng để hiển thị lên web, không lưu vào DB.
 */
public enum OrderStatus {

    // Mỗi dòng = 1 trạng thái, trong ngoặc là tên tiếng Việt của nó
    PENDING("Chờ nhận đồ"),
    RECEIVED("Đã nhận đồ"),
    PROCESSING("Đang xử lý"),
    READY("Sẵn sàng trả"),
    COMPLETED("Hoàn thành"),
    CANCELLED("Đã hủy");

    // Tên tiếng Việt của trạng thái
    private String label;

    // Hàm tạo: nhận chữ trong ngoặc ở trên và gán vào label
    OrderStatus(String label) {
        this.label = label;
    }

    // Lấy tên tiếng Việt. VD: OrderStatus.PENDING.getLabel() → "Chờ nhận đồ"
    public String getLabel() {
        return label;
    }

    // Trả về trạng thái tiếp theo mà nhân viên được chuyển tới (R18).
    // VD: OrderStatus.PENDING.next() → RECEIVED
    // Nếu đơn đã Hoàn thành hoặc Đã hủy thì trả về null (không chuyển được nữa).
    public OrderStatus next() {
        if (this == PENDING) {
            return RECEIVED;
        }
        if (this == RECEIVED) {
            return PROCESSING;
        }
        if (this == PROCESSING) {
            return READY;
        }
        if (this == READY) {
            return COMPLETED;
        }
        return null;
    }
}
