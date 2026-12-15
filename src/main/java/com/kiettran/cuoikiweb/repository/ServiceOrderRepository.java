package com.kiettran.cuoikiweb.repository;

import com.kiettran.cuoikiweb.entity.OrderStatus;
import com.kiettran.cuoikiweb.entity.ServiceOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Truy vấn bảng service_orders (đơn dịch vụ).
 * Các dòng order_items, order_histories được lưu/đọc kèm theo đơn (cascade),
 * nên không cần repository riêng cho 2 bảng đó.
 */
public interface ServiceOrderRepository extends JpaRepository<ServiceOrder, Long> {

    // Đơn của 1 khách, mới nhất lên đầu. "CustomerId" = field customer → id của nó.
    // Dùng cho màn hình "Đơn của tôi".
    List<ServiceOrder> findByCustomerIdOrderByCreatedAtDesc(Long customerId);

    // Khung nhận đồ đã có đơn nào chưa? Dùng khi xóa khung (R11).
    boolean existsBySlotId(Long slotId);

    // Các đơn có trạng thái = status và hoàn thành trong khoảng [from, to].
    // Dùng cho thống kê: lấy đơn COMPLETED trong 1 năm (R23).
    List<ServiceOrder> findByStatusAndCompletedAtBetween(OrderStatus status, LocalDateTime from, LocalDateTime to);

    /**
     * Lọc đơn cho nhân viên (R22). Mỗi điều kiện đều TÙY CHỌN:
     * tham số nào truyền null thì "(:x IS NULL OR ...)" luôn đúng → bỏ qua điều kiện đó.
     *
     * VD: chỉ truyền status = PENDING, còn lại null → lấy tất cả đơn đang chờ nhận đồ.
     *
     * - date:      ngày của khung nhận đồ (o.slot.slotDate → JPA tự JOIN sang bảng pickup_slots)
     * - serviceId: đơn có ít nhất 1 dòng dùng dịch vụ này (EXISTS = "có tồn tại dòng nào thỏa không")
     * - status:    trạng thái hiện tại
     * - code:      mã đơn có chứa chuỗi này (LIKE '%...%')
     */
    @Query("""
            SELECT o FROM ServiceOrder o
            WHERE (:date IS NULL OR o.slot.slotDate = :date)
              AND (:status IS NULL OR o.status = :status)
              AND (:code IS NULL OR o.code LIKE CONCAT('%', :code, '%'))
              AND (:serviceId IS NULL OR EXISTS (
                    SELECT i.id FROM OrderItem i
                    WHERE i.order = o AND i.service.id = :serviceId))
            ORDER BY o.createdAt DESC
            """)
    List<ServiceOrder> search(@Param("date") LocalDate date,
                              @Param("serviceId") Long serviceId,
                              @Param("status") OrderStatus status,
                              @Param("code") String code);
}
