package com.kiettran.cuoikiweb.dto;

import com.kiettran.cuoikiweb.entity.OrderItem;

import java.math.BigDecimal;

/** 1 dòng dịch vụ trong đơn / trong kết quả tính tiền tạm. */
public record OrderItemResponse(Long serviceId, String serviceName, String unit,
                                BigDecimal unitPrice, BigDecimal quantity, BigDecimal lineTotal) {

    public static OrderItemResponse from(OrderItem item) {
        return new OrderItemResponse(item.getService().getId(), item.getServiceName(), item.getUnit(),
                item.getUnitPrice(), item.getQuantity(), item.getLineTotal());
    }
}
