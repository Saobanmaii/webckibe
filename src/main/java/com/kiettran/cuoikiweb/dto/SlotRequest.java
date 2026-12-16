package com.kiettran.cuoikiweb.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.time.LocalTime;

/**
 * Dữ liệu tạo / sửa khung nhận đồ (R8).
 * JSON: { "date": "2026-12-15", "startTime": "08:00", "endTime": "10:00", "maxOrders": 5, "active": true }
 * Kiểm tra "giờ kết thúc > giờ bắt đầu" nằm trong SlotService vì cần so sánh 2 trường với nhau.
 */
@Getter
@Setter
@NoArgsConstructor
public class SlotRequest {
    @NotNull(message = "Vui lòng chọn ngày")
    private LocalDate date;

    @NotNull(message = "Vui lòng nhập giờ bắt đầu")
    private LocalTime startTime;

    @NotNull(message = "Vui lòng nhập giờ kết thúc")
    private LocalTime endTime;

    @NotNull(message = "Vui lòng nhập số đơn tối đa")
    @Min(value = 1, message = "Số đơn tối đa phải từ 1 trở lên")
    @Max(value = 100, message = "Số đơn tối đa không quá 100")
    private Integer maxOrders;

    // Không bắt buộc. Tạo mới: không gửi = mở. Sửa: không gửi = giữ nguyên; false = đóng khung.
    private Boolean active;
}
