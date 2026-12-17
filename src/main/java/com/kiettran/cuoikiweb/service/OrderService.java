package com.kiettran.cuoikiweb.service;

import com.kiettran.cuoikiweb.dto.*;
import com.kiettran.cuoikiweb.entity.*;
import com.kiettran.cuoikiweb.exception.BadRequestException;
import com.kiettran.cuoikiweb.exception.ConflictException;
import com.kiettran.cuoikiweb.exception.ForbiddenException;
import com.kiettran.cuoikiweb.exception.NotFoundException;
import com.kiettran.cuoikiweb.repository.ServiceOrderRepository;
import com.kiettran.cuoikiweb.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/** Nghiệp vụ đơn dịch vụ: tính tiền tạm, đặt, hủy, xem, lọc, chuyển trạng thái (R13–R22). */
@Service
public class OrderService {

    private final ServiceOrderRepository orderRepository;
    private final UserRepository userRepository;
    private final CatalogService catalogService;
    private final SlotService slotService;

    public OrderService(ServiceOrderRepository orderRepository, UserRepository userRepository,
                        CatalogService catalogService, SlotService slotService) {
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
        this.catalogService = catalogService;
        this.slotService = slotService;
    }

    // ======================== PHÍA KHÁCH ========================

    /** Tính tiền tạm theo đơn giá hiện hành (R13). Không lưu gì vào DB. */
    @Transactional(readOnly = true)
    public EstimateResponse estimate(EstimateRequest request) {
        List<OrderItem> items = buildItems(request.getItems());

        List<OrderItemResponse> lines = new ArrayList<>();
        for (OrderItem item : items) {
            lines.add(OrderItemResponse.from(item));
        }
        return new EstimateResponse(lines, sumTotal(items));
    }

    /**
     * Đặt lịch nhận đồ (R14–R17).
     *
     * @Transactional: tất cả các bước dưới đây hoặc cùng thành công, hoặc cùng bị hủy.
     * VD: đã giữ chỗ khung rồi mà lưu đơn bị lỗi → việc giữ chỗ cũng được hoàn tác (rollback).
     */
    @Transactional
    public OrderResponse createOrder(Long customerId, CreateOrderRequest request) {
        User customer = userRepository.findById(customerId)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy người dùng"));

        // R15: khung phải tồn tại và chưa bắt đầu
        PickupSlot slot = slotService.getOrThrow(request.getSlotId());
        if (!slot.isActive()) {
            throw new ConflictException("Khung giờ này đã đóng, vui lòng chọn khung khác");
        }
        if (slot.isStarted()) {
            throw new ConflictException("Khung giờ này đã qua, vui lòng chọn khung khác");
        }

        // R14 + R17: kiểm tra dịch vụ và chụp lại đơn giá lúc đặt
        List<OrderItem> items = buildItems(request.getItems());

        // R15: giữ chỗ (khung đầy → ném lỗi 409, không tạo đơn)
        slotService.reserve(slot.getId());

        ServiceOrder order = new ServiceOrder();
        order.setCustomer(customer);
        order.setSlot(slot);
        order.setPickupAddress(request.getPickupAddress().trim());
        order.setNote(request.getNote());
        order.setStatus(OrderStatus.PENDING); // R16
        for (OrderItem item : items) {
            order.addItem(item);
        }
        order.setTotalAmount(sumTotal(items));
        order.addHistory(OrderStatus.PENDING, "Khách đặt lịch", customer);

        orderRepository.save(order); // cascade: lưu luôn items + histories

        // R16: có id rồi mới tạo được mã. VD id = 12 → "DH000012".
        // Không cần gọi save lần nữa: entity đang được quản lý trong transaction,
        // Hibernate tự UPDATE khi kết thúc hàm.
        order.setCode(String.format("DH%06d", order.getId()));

        return OrderResponse.from(order);
    }

    /** Đơn của tôi, mới nhất trước. */
    @Transactional(readOnly = true)
    public List<OrderResponse> getMyOrders(Long customerId) {
        return toResponses(orderRepository.findByCustomerIdOrderByCreatedAtDesc(customerId));
    }

    /** Chi tiết đơn. Khách chỉ xem được đơn của mình (R20), nhân viên xem được tất cả. */
    @Transactional(readOnly = true)
    public OrderResponse getOrder(Long orderId, User currentUser) {
        ServiceOrder order = getOrThrow(orderId);

        boolean isCustomer = currentUser.getRole() == Role.CUSTOMER;
        boolean isOwner = order.getCustomer().getId().equals(currentUser.getId());
        if (isCustomer && !isOwner) {
            throw new ForbiddenException("Bạn không có quyền xem đơn này");
        }
        return OrderResponse.from(order);
    }

    /** Khách hủy đơn: chỉ đơn của mình, chỉ khi đang Chờ nhận đồ; trả lại chỗ cho khung (R19). */
    @Transactional
    public OrderResponse cancelOrder(Long orderId, Long customerId, String reason) {
        ServiceOrder order = getOrThrow(orderId);

        if (!order.getCustomer().getId().equals(customerId)) {
            throw new ForbiddenException("Bạn không có quyền hủy đơn này");
        }
        if (order.getStatus() != OrderStatus.PENDING) {
            throw new ConflictException("Chỉ được hủy đơn khi đơn đang ở trạng thái Chờ nhận đồ");
        }

        order.setStatus(OrderStatus.CANCELLED);
        slotService.release(order.getSlot().getId());

        String note = "Khách hủy đơn";
        if (reason != null && !reason.isBlank()) {
            note = note + ": " + reason.trim();
        }
        order.addHistory(OrderStatus.CANCELLED, note, order.getCustomer());

        orderRepository.save(order);
        return OrderResponse.from(order);
    }

    // ======================== PHÍA NHÂN VIÊN ========================

    /** Lọc đơn theo ngày nhận, dịch vụ, trạng thái, mã đơn (R22). Tham số nào null thì bỏ qua. */
    @Transactional(readOnly = true)
    public List<OrderResponse> searchOrders(LocalDate date, Long serviceId, OrderStatus status, String code) {
        if (code != null && code.isBlank()) {
            code = null;
        }
        if (code != null) {
            code = code.trim();
        }
        return toResponses(orderRepository.search(date, serviceId, status, code));
    }

    /** Chuyển trạng thái: chỉ được sang đúng bước kế tiếp (R18). Hoàn thành thì ghi thời điểm (R21). */
    @Transactional
    public OrderResponse updateStatus(Long orderId, Long staffId, UpdateStatusRequest request) {
        ServiceOrder order = getOrThrow(orderId);
        User staff = userRepository.findById(staffId)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy người dùng"));

        OrderStatus current = order.getStatus();
        OrderStatus next = current.next();

        if (next == null) {
            throw new ConflictException("Đơn đang ở trạng thái \"" + current.getLabel() + "\", không thể chuyển tiếp");
        }
        if (request.getStatus() != next) {
            throw new ConflictException("Không thể chuyển từ \"" + current.getLabel() + "\" sang \"" + request.getStatus().getLabel()
                            + "\". Bước tiếp theo hợp lệ: \"" + next.getLabel() + "\"");
        }

        order.setStatus(next);
        if (next == OrderStatus.COMPLETED) {
            order.setCompletedAt(LocalDateTime.now());
        }

        String note = request.getNote();
        if (note != null && note.isBlank()) {
            note = null;
        }
        order.addHistory(next, note, staff);

        orderRepository.save(order);
        return OrderResponse.from(order);
    }

    @Transactional
    public OrderResponse updateQuantity(
            Long orderId,
            OrderItemRequest request) {

        ServiceOrder order = getOrThrow(orderId);

        if (order.getStatus() != OrderStatus.RECEIVED) {
            throw new ConflictException(
                    "Chỉ được cập nhật số lượng khi đã nhận đồ"
            );
        }

        for (OrderItem item : order.getItems()) {

            if (item.getService().getId().equals(request.getServiceId())) {

                item.setQuantity(request.getQuantity());

                item.setLineTotal(
                        item.getUnitPrice()
                                .multiply(request.getQuantity())
                                .setScale(0, RoundingMode.HALF_UP)
                );

                order.setTotalAmount(sumTotal(order.getItems()));

                orderRepository.save(order);

                return OrderResponse.from(order);
            }
        }

        throw new NotFoundException(
                "Không tìm thấy dịch vụ trong đơn hàng"
        );
    }


    // ======================== HÀM DÙNG CHUNG ========================

    private ServiceOrder getOrThrow(Long orderId) {
        return orderRepository.findById(orderId)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy đơn"));
    }

    /**
     * Từ danh sách khách chọn → tạo các OrderItem (chưa lưu DB).
     * - Không lặp dịch vụ, dịch vụ phải đang cung cấp (R14)
     * - Chụp lại tên, đơn vị, đơn giá HIỆN TẠI vào item (R17)
     * Dùng chung cho cả tính tiền tạm và đặt đơn.
     */
    private List<OrderItem> buildItems(List<OrderItemRequest> requests) {
        Set<Long> chosenServiceIds = new HashSet<>();
        List<OrderItem> items = new ArrayList<>();

        for (OrderItemRequest r : requests) {
            // Set.add trả về false nếu id đã có trong set → bị chọn trùng
            if (!chosenServiceIds.add(r.getServiceId())) {
                throw new BadRequestException("Mỗi dịch vụ chỉ được chọn một lần trong đơn");
            }

            LaundryService service = catalogService.getOrThrow(r.getServiceId());
            if (!service.isActive()) {
                throw new ConflictException("Dịch vụ \"" + service.getName() + "\" hiện đã ngừng cung cấp");
            }

            OrderItem item = new OrderItem();
            item.setService(service);
            item.setServiceName(service.getName());
            item.setUnit(service.getUnit());
            item.setUnitPrice(service.getUnitPrice());
            item.setQuantity(r.getQuantity());
            // Thành tiền = đơn giá × số lượng, làm tròn về số nguyên (VNĐ)
            item.setLineTotal(service.getUnitPrice().multiply(r.getQuantity()).setScale(0, RoundingMode.HALF_UP));
            items.add(item);
        }
        return items;
    }

    private BigDecimal sumTotal(List<OrderItem> items) {
        BigDecimal total = BigDecimal.ZERO;
        for (OrderItem item : items) {
            total = total.add(item.getLineTotal());
        }
        return total;
    }

    private List<OrderResponse> toResponses(List<ServiceOrder> orders) {
        List<OrderResponse> result = new ArrayList<>();
        for (ServiceOrder order : orders) {
            result.add(OrderResponse.from(order));
        }
        return result;
    }
}
