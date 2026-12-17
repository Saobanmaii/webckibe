package com.kiettran.cuoikiweb.controller;

import com.kiettran.cuoikiweb.dto.OrderItemRequest;
import com.kiettran.cuoikiweb.dto.OrderResponse;
import com.kiettran.cuoikiweb.dto.UpdateStatusRequest;
import com.kiettran.cuoikiweb.entity.OrderStatus;
import com.kiettran.cuoikiweb.entity.User;
import com.kiettran.cuoikiweb.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

/** Đơn dịch vụ – phía nhân viên. Mọi URL /api/staff/** chỉ STAFF gọi được (SecurityConfig). */
@RestController
@RequestMapping("/api/staff/orders")
public class StaffOrderController {

    private final OrderService orderService;

    public StaffOrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    // GET /api/staff/orders?date=2026-12-15&serviceId=1&status=PENDING&code=DH00
    // Tham số nào cũng không bắt buộc
    @GetMapping
    public List<OrderResponse> search(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) Long serviceId,
            @RequestParam(required = false) OrderStatus status,
            @RequestParam(required = false) String code) {
        return orderService.searchOrders(date, serviceId, status, code);
    }

    // PUT /api/staff/orders/{id}/status   body { "status": "RECEIVED", "note": "..." }
    @PutMapping("/{id}/status")
    public OrderResponse updateStatus(@PathVariable Long id,
                                      @AuthenticationPrincipal User currentUser,
                                      @Valid @RequestBody UpdateStatusRequest request) {
        return orderService.updateStatus(id, currentUser.getId(), request);
    }

    @PutMapping("/{id}/quantity")
    public OrderResponse updateQuantity(
            @PathVariable Long id,
            @Valid @RequestBody OrderItemRequest request) {

        return orderService.updateQuantity(id, request);
    }
}
