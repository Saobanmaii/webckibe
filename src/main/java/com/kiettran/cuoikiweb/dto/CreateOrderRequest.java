package com.kiettran.cuoikiweb.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

/** Đặt lịch nhận đồ (R14–R17). */
public record CreateOrderRequest(

        @NotNull(message = "Vui lòng chọn khung nhận đồ")
        Long slotId,

        @NotBlank(message = "Vui lòng nhập địa chỉ nhận đồ")
        @Size(max = 255, message = "Địa chỉ tối đa 255 ký tự")
        String pickupAddress,

        @Size(max = 500, message = "Ghi chú tối đa 500 ký tự")
        String note,

        @NotEmpty(message = "Vui lòng chọn ít nhất một dịch vụ")
        @Valid
        List<OrderItemRequest> items
) {
}
