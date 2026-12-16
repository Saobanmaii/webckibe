package com.kiettran.cuoikiweb.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

/** 1 dòng khách chọn: dịch vụ nào, số lượng bao nhiêu. VD { "serviceId": 1, "quantity": 2.5 } */
@Getter
@Setter
@NoArgsConstructor
public class OrderItemRequest {
    @NotNull(message = "Vui lòng chọn dịch vụ")
    private Long serviceId;
    @NotNull(message = "Vui lòng nhập số lượng")
    @Positive(message = "Số lượng phải lớn hơn 0")
    @Digits(integer = 8, fraction = 2, message = "Số lượng tối đa 2 chữ số sau dấu phẩy")
    private BigDecimal quantity;
}
