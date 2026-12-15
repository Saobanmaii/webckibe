package com.kiettran.cuoikiweb.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Bảng service_orders: một đơn dịch vụ giặt là.
 * (Không đặt tên class là "Order" vì ORDER là từ khóa trong SQL/JPQL, dễ gây lỗi.)
 */
@Entity
@Table(name = "service_orders")
@Getter
@Setter
@NoArgsConstructor
public class ServiceOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Mã đơn dạng DH000001 (R16), tạo từ id SAU KHI lưu lần đầu,
     * nên cột này cho phép null lúc vừa insert.
     */
    @Column(unique = true, length = 20)
    private String code;

    /** Nhiều đơn thuộc 1 khách hàng → cột customer_id. */
    @ManyToOne(optional = false)
    @JoinColumn(name = "customer_id")
    private User customer;

    /** Nhiều đơn thuộc 1 khung nhận đồ → cột slot_id. */
    @ManyToOne(optional = false)
    @JoinColumn(name = "slot_id")
    private PickupSlot slot;

    @Column(nullable = false, length = 255)
    private String pickupAddress;

    @Column(length = 500)
    private String note;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private OrderStatus status = OrderStatus.PENDING;

    /** Tổng tiền tính theo đơn giá LÚC ĐẶT (R17). */
    @Column(nullable = false, precision = 14, scale = 0)
    private BigDecimal totalAmount = BigDecimal.ZERO;

    @Column(nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    /** Thời điểm chuyển sang Hoàn thành, dùng để thống kê doanh thu theo tháng (R21). */
    private LocalDateTime completedAt;

    /**
     * Các item (dòng dịch vụ) của đơn này. 1 item = 1 dịch vụ + số lượng (VD: Giặt sấy 3kg).
     *
     * mappedBy = "order": dựa vào field "order" trong class OrderItem (cột order_id
     *   ở bảng order_items) để biết item nào thuộc đơn nào.
     *
     * cascade = ALL: chỉ đi 1 chiều ĐƠN → ITEM.
     *   save(đơn) → tự lưu các item trong list; delete(đơn) → tự xóa các item.
     *   Sửa/xóa 1 item thì KHÔNG ảnh hưởng ngược lên đơn.
     *   Nhờ vậy không cần OrderItemRepository.
     *
     * orphanRemoval = true: gỡ item khỏi list (items.remove(x)) rồi save(đơn)
     *   → item bị xóa luôn dưới DB. Nếu không có thì item chỉ mất khỏi list Java,
     *   DB vẫn còn, phải tự gọi delete thêm.
     */
    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id")
    private List<OrderItem> items = new ArrayList<>();

    /**
     * Lịch sử xử lý của đơn (R18). Hoạt động y hệt items ở trên.
     * mappedBy = "order" ở đây là field "order" trong class OrderHistory (không phải OrderItem).
     */
    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id")
    private List<OrderHistory> histories = new ArrayList<>();

    /** Thêm 1 dòng dịch vụ và gắn 2 chiều (dòng biết nó thuộc đơn nào). */
    public void addItem(OrderItem item) {
        item.setOrder(this);
        items.add(item);
    }

    /** Ghi 1 dòng lịch sử: trạng thái mới, ghi chú, ai đổi, lúc nào. */
    public void addHistory(OrderStatus status, String note, User changedBy) {
        OrderHistory history = new OrderHistory();
        history.setOrder(this);
        history.setStatus(status);
        history.setNote(note);
        history.setChangedBy(changedBy);
        histories.add(history);
    }
}
