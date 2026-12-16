package com.kiettran.cuoikiweb.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import com.kiettran.cuoikiweb.entity.OrderItem;

import java.math.BigDecimal;

/** 1 dòng dịch vụ trong đơn / trong kết quả tính tiền tạm. */
@Getter
@AllArgsConstructor
public class OrderItemResponse {
    private Long serviceId;
    private String serviceName;
    private String unit;
    private BigDecimal unitPrice;
    private BigDecimal quantity;
    private BigDecimal lineTotal;

    public static OrderItemResponse from(OrderItem item) {
        return new OrderItemResponse(item.getService().getId(), item.getServiceName(), item.getUnit(),
                item.getUnitPrice(), item.getQuantity(), item.getLineTotal());
    }
}
