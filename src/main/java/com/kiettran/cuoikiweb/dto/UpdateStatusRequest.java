package com.kiettran.cuoikiweb.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

import com.kiettran.cuoikiweb.entity.OrderStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Nhân viên chuyển trạng thái đơn. VD { "status": "RECEIVED", "note": "Đã nhận 2 túi đồ" }
 * Gửi chữ không có trong enum (VD "ABC") → 400 "Dữ liệu gửi lên không đúng định dạng".
 */
@Getter
@Setter
@NoArgsConstructor
public class UpdateStatusRequest {
    @NotNull(message = "Vui lòng chọn trạng thái mới")
    private OrderStatus status;
    @Size(max = 500, message = "Ghi chú tối đa 500 ký tự")
    private String note;
}
