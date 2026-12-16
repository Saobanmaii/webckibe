package com.kiettran.cuoikiweb.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;

/** Kết quả tính tiền tạm: từng dòng + tổng tiền (theo đơn giá hiện hành). */
@Getter
@AllArgsConstructor
public class EstimateResponse {
    private List<OrderItemResponse> items;
    private BigDecimal total;
}
