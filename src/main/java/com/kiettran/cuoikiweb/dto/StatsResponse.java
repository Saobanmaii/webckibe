package com.kiettran.cuoikiweb.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

/** Kết quả thống kê theo năm (R23). Chỉ tính đơn Hoàn thành. */
public record StatsResponse(
        int year,
        int totalCompletedOrders,
        BigDecimal totalRevenue,
        List<MonthStat> monthly,                 // luôn đủ 12 tháng
        Map<String, BigDecimal> quantityByUnit,  // VD { "kg": 42.5, "cái": 31 }
        List<TopService> topServices             // tối đa 5 dịch vụ
) {

    public record MonthStat(int month, int completedOrders, BigDecimal revenue) {
    }

    public record TopService(Long serviceId, String serviceName, String unit,
                             int orderCount, BigDecimal totalQuantity, BigDecimal revenue) {
    }
}
