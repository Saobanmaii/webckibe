package com.kiettran.cuoikiweb.repository;

import com.kiettran.cuoikiweb.entity.PickupSlot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

/** Truy vấn bảng pickup_slots (khung nhận đồ). */
public interface PickupSlotRepository extends JpaRepository<PickupSlot, Long> {

    // Lấy các khung có ngày nằm trong khoảng [from, to], sắp xếp theo ngày rồi giờ bắt đầu.
    // VD: from = 15/12, to = 21/12 → các khung của 7 ngày đó.
    List<PickupSlot> findBySlotDateBetweenOrderBySlotDateAscStartTimeAsc(LocalDate from, LocalDate to);

    // Các khung của ĐÚNG 1 ngày. Dùng để kiểm tra khung mới có trùng giờ khung cũ không.
    List<PickupSlot> findBySlotDate(LocalDate date);

    /**
     * GIỮ CHỖ: tăng số đơn đã đặt lên 1, NHƯNG chỉ khi khung còn chỗ (R15).
     *
     * Trả về số dòng được cập nhật:
     *   1 → giữ chỗ thành công
     *   0 → khung đã đầy (điều kiện bookedCount < maxOrders sai) → báo lỗi cho khách
     *
     * Vì sao không làm kiểu: đọc slot → if (còn chỗ) → bookedCount++ → save?
     * → Nếu 2 khách bấm đặt CÙNG LÚC chỗ cuối cùng, cả 2 đều đọc thấy "còn 1 chỗ"
     *   và cả 2 đều đặt được → vượt số đơn tối đa.
     *   Gộp "kiểm tra + tăng" vào 1 câu UPDATE thì MySQL tự xếp hàng 2 câu lệnh,
     *   câu chạy sau sẽ thấy đã đầy → cập nhật 0 dòng.
     *
     * Đây là JPQL: viết theo tên CLASS và tên FIELD Java (PickupSlot, bookedCount),
     * không phải tên bảng/cột (pickup_slots, booked_count).
     * @Modifying: báo cho Spring biết đây là câu UPDATE/DELETE, không phải SELECT.
     */
    @Modifying
    @Query("UPDATE PickupSlot s SET s.bookedCount = s.bookedCount + 1 "
            + "WHERE s.id = :id AND s.bookedCount < s.maxOrders")
    int reserve(@Param("id") Long id);

    /**
     * TRẢ CHỖ: giảm số đơn đã đặt đi 1 (khi khách hủy đơn, R19).
     * Điều kiện bookedCount > 0 để không bao giờ bị âm.
     */
    @Modifying
    @Query("UPDATE PickupSlot s SET s.bookedCount = s.bookedCount - 1 "
            + "WHERE s.id = :id AND s.bookedCount > 0")
    int release(@Param("id") Long id);
}
