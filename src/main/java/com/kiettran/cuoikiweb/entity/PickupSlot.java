package com.kiettran.cuoikiweb.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

/** Bảng pickup_slots: khung giờ nhân viên đến nhận đồ. */
@Entity
@Table(name = "pickup_slots")
@Getter
@Setter
@NoArgsConstructor
public class PickupSlot {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private LocalDate slotDate;

    @Column(nullable = false)
    private LocalTime startTime;

    @Column(nullable = false)
    private LocalTime endTime;

    /** Số đơn tối đa khung này nhận. */
    @Column(nullable = false)
    private int maxOrders;

    /** Số đơn đang giữ chỗ (đơn đã hủy thì đã được trả chỗ). */
    @Column(nullable = false)
    private int bookedCount = 0;

    /** Số lượt còn nhận (R9). Hàm get... nên khi trả JSON/đọc code đều dùng được như 1 thuộc tính. */
    public int getRemaining() {
        return maxOrders - bookedCount;
    }

    /** Khung đã bắt đầu (hoặc đã qua) chưa. */
    public boolean isStarted() {
        return LocalDateTime.of(slotDate, startTime).isBefore(LocalDateTime.now());
    }

    /** Còn đặt được không: chưa bắt đầu và còn chỗ. */
    public boolean isAvailable() {
        return !isStarted() && getRemaining() > 0;
    }
}
