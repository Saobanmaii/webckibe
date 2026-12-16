package com.kiettran.cuoikiweb.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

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
@Getter
@AllArgsConstructor
public class OrderResponse {
    private Long id;
    private String code;
    private OrderStatus status;
    private String statusLabel;
    private OrderStatus nextStatus;    // bước kế tiếp nhân viên được chuyển tới, null nếu đơn đã kết thúc
    private String nextStatusLabel;
    private CustomerInfo customer;
    private SlotInfo slot;
    private String pickupAddress;
    private String note;
    private BigDecimal totalAmount;
    private LocalDateTime createdAt;
    private LocalDateTime completedAt;
    private List<OrderItemResponse> items;
    private List<HistoryInfo> histories;

    // Các record nhỏ lồng bên trong: chỉ lấy vài thông tin cần thiết của khách, khung, lịch sử
    @Getter
    @AllArgsConstructor
    public static class CustomerInfo {
        private Long id;
        private String fullName;
        private String phone;
    }

    @Getter
    @AllArgsConstructor
    public static class SlotInfo {
        private Long id;
        private LocalDate date;
        private LocalTime startTime;
        private LocalTime endTime;
    }

    @Getter
    @AllArgsConstructor
    public static class HistoryInfo {
        private OrderStatus status;
        private String statusLabel;
        private String note;
        private String changedBy;
        private LocalDateTime changedAt;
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
