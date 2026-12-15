package com.kiettran.cuoikiweb.dto;

import com.kiettran.cuoikiweb.entity.OrderHistory;
import com.kiettran.cuoikiweb.entity.OrderItem;
import com.kiettran.cuoikiweb.entity.OrderStatus;
import com.kiettran.cuoikiweb.entity.ServiceOrder;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Thông tin đầy đủ của 1 đơn trả về FE (xem mẫu JSON trong docs/03-API-SPEC.md mục 4).
 * Dùng chung cho cả danh sách và chi tiết cho đơn giản.
 */
public record OrderResponse(
        Long id,
        String code,
        OrderStatus status,
        String statusLabel,
        OrderStatus nextStatus,       // bước kế tiếp nhân viên được chuyển tới, null nếu đơn đã kết thúc
        String nextStatusLabel,
        CustomerInfo customer,
        SlotInfo slot,
        String pickupAddress,
        String note,
        BigDecimal totalAmount,
        LocalDateTime createdAt,
        LocalDateTime completedAt,
        List<OrderItemResponse> items,
        List<HistoryInfo> histories
) {

    // Các record nhỏ lồng bên trong: chỉ lấy vài thông tin cần thiết của khách, khung, lịch sử
    public record CustomerInfo(Long id, String fullName, String phone) {
    }

    public record SlotInfo(Long id, LocalDate date, LocalTime startTime, LocalTime endTime) {
    }

    public record HistoryInfo(OrderStatus status, String statusLabel, String note,
                              String changedBy, LocalDateTime changedAt) {
    }

    /** Chuyển entity ServiceOrder → OrderResponse. Phải gọi bên trong Service (@Transactional). */
    public static OrderResponse from(ServiceOrder order) {
        OrderStatus next = order.getStatus().next();

        CustomerInfo customer = new CustomerInfo(
                order.getCustomer().getId(),
                order.getCustomer().getFullName(),
                order.getCustomer().getPhone());

        SlotInfo slot = new SlotInfo(
                order.getSlot().getId(),
                order.getSlot().getSlotDate(),
                order.getSlot().getStartTime(),
                order.getSlot().getEndTime());

        List<OrderItemResponse> items = new ArrayList<>();
        for (OrderItem item : order.getItems()) {
            items.add(OrderItemResponse.from(item));
        }

        List<HistoryInfo> histories = new ArrayList<>();
        for (OrderHistory h : order.getHistories()) {
            histories.add(new HistoryInfo(h.getStatus(), h.getStatus().getLabel(), h.getNote(),
                    h.getChangedBy().getFullName(), h.getChangedAt()));
        }

        return new OrderResponse(
                order.getId(),
                order.getCode(),
                order.getStatus(),
                order.getStatus().getLabel(),
                next,
                next == null ? null : next.getLabel(),
                customer,
                slot,
                order.getPickupAddress(),
                order.getNote(),
                order.getTotalAmount(),
                order.getCreatedAt(),
                order.getCompletedAt(),
                items,
                histories);
    }
}
