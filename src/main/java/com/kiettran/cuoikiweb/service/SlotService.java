package com.kiettran.cuoikiweb.service;

import com.kiettran.cuoikiweb.dto.SlotRequest;
import com.kiettran.cuoikiweb.dto.SlotResponse;
import com.kiettran.cuoikiweb.entity.PickupSlot;
import com.kiettran.cuoikiweb.exception.ApiException;
import com.kiettran.cuoikiweb.repository.PickupSlotRepository;
import com.kiettran.cuoikiweb.repository.ServiceOrderRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/** Quản lý khung nhận đồ (R8–R11) + giữ chỗ / trả chỗ (R15, R19). */
@Service
public class SlotService {

    private final PickupSlotRepository slotRepository;
    private final ServiceOrderRepository orderRepository;

    public SlotService(PickupSlotRepository slotRepository, ServiceOrderRepository orderRepository) {
        this.slotRepository = slotRepository;
        this.orderRepository = orderRepository;
    }

    /** Danh sách khung từ ngày from đến ngày to (mặc định: hôm nay → 7 ngày sau). */
    @Transactional(readOnly = true)
    public List<SlotResponse> list(LocalDate from, LocalDate to) {
        if (from == null) {
            from = LocalDate.now();
        }
        if (to == null) {
            to = from.plusDays(7);
        }
        if (to.isBefore(from)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Ngày kết thúc phải sau ngày bắt đầu");
        }

        List<SlotResponse> result = new ArrayList<>();
        for (PickupSlot slot : slotRepository.findBySlotDateBetweenOrderBySlotDateAscStartTimeAsc(from, to)) {
            result.add(SlotResponse.from(slot));
        }
        return result;
    }

    @Transactional
    public SlotResponse create(SlotRequest request) {
        validate(request, null); // null: khung mới, chưa có id

        PickupSlot slot = new PickupSlot();
        copyFromRequest(slot, request);
        slotRepository.save(slot);
        return SlotResponse.from(slot);
    }

    @Transactional
    public SlotResponse update(Long id, SlotRequest request) {
        PickupSlot slot = getOrThrow(id);
        validate(request, id); // bỏ qua chính khung đang sửa khi kiểm tra trùng giờ

        // R10: không giảm số đơn tối đa xuống thấp hơn số đơn đã đặt
        if (request.getMaxOrders() < slot.getBookedCount()) {
            throw new ApiException(HttpStatus.CONFLICT,
                    "Số đơn tối đa không được nhỏ hơn số đơn đã đặt (" + slot.getBookedCount() + ")");
        }

        copyFromRequest(slot, request);
        slotRepository.save(slot);
        return SlotResponse.from(slot);
    }

    /** R11: chỉ xóa được khung chưa có đơn nào (kể cả đơn đã hủy, vì đơn vẫn trỏ tới khung). */
    @Transactional
    public void delete(Long id) {
        PickupSlot slot = getOrThrow(id);
        if (orderRepository.existsBySlotId(id)) {
            throw new ApiException(HttpStatus.CONFLICT, "Khung đã có đơn đặt, không thể xóa");
        }
        slotRepository.delete(slot);
    }

    public PickupSlot getOrThrow(Long id) {
        return slotRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Không tìm thấy khung nhận đồ"));
    }

    /**
     * GIỮ 1 chỗ trong khung (gọi khi đặt đơn).
     * Câu UPDATE có điều kiện "còn chỗ" → 0 dòng được cập nhật nghĩa là khung đã đầy.
     * Phải được gọi bên trong 1 @Transactional (của OrderService).
     */
    public void reserve(Long slotId) {
        int updated = slotRepository.reserve(slotId);
        if (updated == 0) {
            throw new ApiException(HttpStatus.CONFLICT, "Khung giờ này đã đủ số đơn, vui lòng chọn khung khác");
        }
    }

    /** TRẢ 1 chỗ cho khung (gọi khi hủy đơn). */
    public void release(Long slotId) {
        slotRepository.release(slotId);
    }

    // R8: giờ kết thúc > giờ bắt đầu, không tạo khung cho ngày đã qua, không trùng giờ khung khác cùng ngày
    private void validate(SlotRequest request, Long currentId) {
        if (!request.getEndTime().isAfter(request.getStartTime())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Giờ kết thúc phải sau giờ bắt đầu");
        }
        if (request.getDate().isBefore(LocalDate.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Không thể tạo khung cho ngày đã qua");
        }

        // 2 khoảng giờ TRÙNG nhau khi: đầu khung này < cuối khung kia VÀ đầu khung kia < cuối khung này
        // VD 08:00–10:00 và 09:00–11:00 → trùng; 08:00–10:00 và 10:00–12:00 → không trùng (nối tiếp)
        for (PickupSlot other : slotRepository.findBySlotDate(request.getDate())) {
            if (other.getId().equals(currentId)) {
                continue; // chính khung đang sửa
            }
            boolean overlap = request.getStartTime().isBefore(other.getEndTime())
                    && other.getStartTime().isBefore(request.getEndTime());
            if (overlap) {
                throw new ApiException(HttpStatus.CONFLICT,
                        "Trùng giờ với khung " + other.getStartTime() + " – " + other.getEndTime() + " cùng ngày");
            }
        }
    }

    private void copyFromRequest(PickupSlot slot, SlotRequest request) {
        slot.setSlotDate(request.getDate());
        slot.setStartTime(request.getStartTime());
        slot.setEndTime(request.getEndTime());
        slot.setMaxOrders(request.getMaxOrders());
        // Có gửi active thì mới đổi (VD nút "Đóng khung" gửi false), không gửi thì giữ nguyên
        if (request.getActive() != null) {
            slot.setActive(request.getActive());
        }
    }
}
