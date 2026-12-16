package com.kiettran.cuoikiweb.controller;

import com.kiettran.cuoikiweb.dto.*;
import com.kiettran.cuoikiweb.entity.User;
import com.kiettran.cuoikiweb.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Đơn dịch vụ – phía khách hàng.
 * Quyền (SecurityConfig): estimate công khai; tạo đơn, /my, hủy: CUSTOMER; xem chi tiết: đăng nhập.
 */
@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    // POST /api/orders/estimate — tính tiền tạm
    @PostMapping("/estimate")
    public EstimateResponse estimate(@Valid @RequestBody EstimateRequest request) {
        return orderService.estimate(request);
    }

    // POST /api/orders — đặt lịch nhận đồ
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrderResponse create(@AuthenticationPrincipal User currentUser,
                                @Valid @RequestBody CreateOrderRequest request) {
        return orderService.createOrder(currentUser.getId(), request);
    }

    // GET /api/orders/my — đơn của tôi
    @GetMapping("/my")
    public List<OrderResponse> myOrders(@AuthenticationPrincipal User currentUser) {
        return orderService.getMyOrders(currentUser.getId());
    }

    // GET /api/orders/{id} — chi tiết đơn (khách chỉ xem được đơn của mình)
    @GetMapping("/{id}")
    public OrderResponse detail(@PathVariable Long id, @AuthenticationPrincipal User currentUser) {
        return orderService.getOrder(id, currentUser);
    }

    // POST /api/orders/{id}/cancel — hủy đơn, body { "reason": "..." } không bắt buộc
    @PostMapping("/{id}/cancel")
    public OrderResponse cancel(@PathVariable Long id,
                                @AuthenticationPrincipal User currentUser,
                                @Valid @RequestBody(required = false) CancelOrderRequest request) {
        String reason = (request == null) ? null : request.getReason();
        return orderService.cancelOrder(id, currentUser.getId(), reason);
    }
}
