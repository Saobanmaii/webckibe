package com.kiettran.cuoikiweb.dto;

import com.kiettran.cuoikiweb.entity.PickupSlot;

import java.time.LocalDate;
import java.time.LocalTime;

/**
 * Thông tin 1 khung nhận đồ trả về FE.
 * remaining = số lượt còn nhận (R9); active = đang mở hay đã đóng;
 * available = còn đặt được không (đang mở + chưa bắt đầu + còn chỗ).
 */
public record SlotResponse(Long id, LocalDate date, LocalTime startTime, LocalTime endTime,
                           int maxOrders, int bookedCount, int remaining, boolean active, boolean available) {

    public static SlotResponse from(PickupSlot slot) {
        return new SlotResponse(slot.getId(), slot.getSlotDate(), slot.getStartTime(), slot.getEndTime(),
                slot.getMaxOrders(), slot.getBookedCount(), slot.getRemaining(), slot.isActive(), slot.isAvailable());
    }
}
