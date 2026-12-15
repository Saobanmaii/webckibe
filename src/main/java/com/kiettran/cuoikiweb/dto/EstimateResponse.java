package com.kiettran.cuoikiweb.dto;

import java.math.BigDecimal;
import java.util.List;

/** Kết quả tính tiền tạm: từng dòng + tổng tiền (theo đơn giá hiện hành). */
public record EstimateResponse(List<OrderItemResponse> items, BigDecimal total) {
}
