package com.kiettran.cuoikiweb.service;

import com.kiettran.cuoikiweb.dto.StatsResponse;
import com.kiettran.cuoikiweb.entity.OrderItem;
import com.kiettran.cuoikiweb.entity.OrderStatus;
import com.kiettran.cuoikiweb.entity.ServiceOrder;
import com.kiettran.cuoikiweb.repository.ServiceOrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

/**
 * Thống kê theo năm (R23). Chỉ tính đơn HOÀN THÀNH, theo tháng hoàn thành.
 *
 * Cách làm: lấy hết đơn hoàn thành trong năm ra Java rồi dùng vòng lặp để cộng dồn.
 * Dễ hiểu và dễ thêm chỉ số mới; dữ liệu bài tập nhỏ nên không lo chậm.
 */
@Service
public class StatsService {

    private final ServiceOrderRepository orderRepository;

    public StatsService(ServiceOrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    @Transactional(readOnly = true)
    public StatsResponse getStats(Integer year) {
        int y = (year == null) ? LocalDate.now().getYear() : year;
        LocalDateTime from = LocalDateTime.of(y, 1, 1, 0, 0, 0);
        LocalDateTime to = LocalDateTime.of(y, 12, 31, 23, 59, 59);

        List<ServiceOrder> orders = orderRepository.findByStatusAndCompletedAtBetween(OrderStatus.COMPLETED, from, to);

        // ----- 1. Số đơn + doanh thu từng tháng (đủ 12 tháng, tháng không có đơn = 0) -----
        List<StatsResponse.MonthStat> monthly = new ArrayList<>();
        BigDecimal totalRevenue = BigDecimal.ZERO;
        for (int month = 1; month <= 12; month++) {
            int count = 0;
            BigDecimal revenue = BigDecimal.ZERO;
            for (ServiceOrder order : orders) {
                if (order.getCompletedAt().getMonthValue() == month) {
                    count++;
                    revenue = revenue.add(order.getTotalAmount());
                }
            }
            monthly.add(new StatsResponse.MonthStat(month, count, revenue));
            totalRevenue = totalRevenue.add(revenue);
        }

        // ----- 2. Tổng số lượng theo đơn vị + 3. cộng dồn theo từng dịch vụ -----
        Map<String, BigDecimal> quantityByUnit = new LinkedHashMap<>();
        Map<Long, ServiceSummary> byService = new HashMap<>();

        for (ServiceOrder order : orders) {
            for (OrderItem item : order.getItems()) {
                // VD "kg" đang 10 + item 2.5 → 12.5
                BigDecimal oldQty = quantityByUnit.getOrDefault(item.getUnit(), BigDecimal.ZERO);
                quantityByUnit.put(item.getUnit(), oldQty.add(item.getQuantity()));

                Long serviceId = item.getService().getId();
                ServiceSummary summary = byService.get(serviceId);
                if (summary == null) {
                    summary = new ServiceSummary(serviceId, item.getServiceName(), item.getUnit());
                    byService.put(serviceId, summary);
                }
                summary.orderCount++; // mỗi đơn chỉ có 1 dòng cho 1 dịch vụ → mỗi dòng = 1 đơn
                summary.totalQuantity = summary.totalQuantity.add(item.getQuantity());
                summary.revenue = summary.revenue.add(item.getLineTotal());
            }
        }

        // ----- 3. Top 5 dịch vụ: nhiều đơn nhất trước, bằng nhau thì doanh thu cao hơn trước -----
        List<ServiceSummary> sorted = new ArrayList<>(byService.values());
        sorted.sort((a, b) -> {
            if (a.orderCount != b.orderCount) {
                return b.orderCount - a.orderCount;
            }
            return b.revenue.compareTo(a.revenue);
        });

        List<StatsResponse.TopService> topServices = new ArrayList<>();
        for (int i = 0; i < sorted.size() && i < 5; i++) {
            ServiceSummary s = sorted.get(i);
            topServices.add(new StatsResponse.TopService(s.serviceId, s.serviceName, s.unit,
                    s.orderCount, s.totalQuantity, s.revenue));
        }

        return new StatsResponse(y, orders.size(), totalRevenue, monthly, quantityByUnit, topServices);
    }

    /** Class phụ để cộng dồn số liệu của 1 dịch vụ trong lúc duyệt. */
    private static class ServiceSummary {
        Long serviceId;
        String serviceName;
        String unit;
        int orderCount = 0;
        BigDecimal totalQuantity = BigDecimal.ZERO;
        BigDecimal revenue = BigDecimal.ZERO;

        ServiceSummary(Long serviceId, String serviceName, String unit) {
            this.serviceId = serviceId;
            this.serviceName = serviceName;
            this.unit = unit;
        }
    }
}
