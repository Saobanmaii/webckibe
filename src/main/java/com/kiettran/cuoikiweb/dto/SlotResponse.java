package com.kiettran.cuoikiweb.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import com.kiettran.cuoikiweb.entity.PickupSlot;

import java.time.LocalDate;
import java.time.LocalTime;

/**
 * Thông tin 1 khung nhận đồ trả về FE.
 * remaining = số lượt còn nhận (R9); active = đang mở hay đã đóng;
 * available = còn đặt được không (đang mở + chưa bắt đầu + còn chỗ).
 */
@Getter
@AllArgsConstructor
public class SlotResponse {
    private Long id;
    private LocalDate date;
    private LocalTime startTime;
    private LocalTime endTime;
    private int maxOrders;
    private int bookedCount;
    private int remaining;
    private boolean active;
    private boolean available;

    public static SlotResponse from(PickupSlot slot) {
        return new SlotResponse(slot.getId(), slot.getSlotDate(), slot.getStartTime(), slot.getEndTime(),
                slot.getMaxOrders(), slot.getBookedCount(), slot.getRemaining(), slot.isActive(), slot.isAvailable());
    }
}
