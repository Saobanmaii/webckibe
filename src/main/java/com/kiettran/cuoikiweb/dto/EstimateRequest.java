package com.kiettran.cuoikiweb.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;

import java.util.List;

/** Tính tiền tạm (R13): chỉ cần danh sách dịch vụ + số lượng. */
public record EstimateRequest(

        // @Valid: kiểm tra luôn từng phần tử bên trong list (OrderItemRequest)
        @NotEmpty(message = "Vui lòng chọn ít nhất một dịch vụ")
        @Valid
        List<OrderItemRequest> items
) {
}
