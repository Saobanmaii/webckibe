package com.kiettran.cuoikiweb.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

/** Kết quả thống kê theo năm (R23). Chỉ tính đơn Hoàn thành. */
@Getter
@AllArgsConstructor
public class StatsResponse {
    private int year;
    private int totalCompletedOrders;
    private BigDecimal totalRevenue;
    private List<MonthStat> monthly;    // luôn đủ 12 tháng
    private Map<String, BigDecimal> quantityByUnit;    // VD { "kg": 42.5, "cái": 31 }
    private List<TopService> topServices;    // tối đa 5 dịch vụ

    @Getter
    @AllArgsConstructor
    public static class MonthStat {
        private int month;
        private int completedOrders;
        private BigDecimal revenue;
    }

    @Getter
    @AllArgsConstructor
    public static class TopService {
        private Long serviceId;
        private String serviceName;
        private String unit;
        private int orderCount;
        private BigDecimal totalQuantity;
        private BigDecimal revenue;
    }
}
