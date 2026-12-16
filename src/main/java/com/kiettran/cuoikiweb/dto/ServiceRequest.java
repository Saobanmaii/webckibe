package com.kiettran.cuoikiweb.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

/** Dữ liệu thêm / sửa dịch vụ (R6). */
@Getter
@Setter
@NoArgsConstructor
public class ServiceRequest {
    @NotBlank(message = "Vui lòng nhập mã dịch vụ")
    @Size(max = 20, message = "Mã dịch vụ tối đa 20 ký tự")
    private String code;

    @NotBlank(message = "Vui lòng nhập tên dịch vụ")
    @Size(max = 100, message = "Tên dịch vụ tối đa 100 ký tự")
    private String name;

    // Nhóm dịch vụ: không bắt buộc. VD "Giặt sấy"
    @Size(max = 50, message = "Nhóm dịch vụ tối đa 50 ký tự")
    private String category;

    @NotBlank(message = "Vui lòng nhập đơn vị tính")
    @Size(max = 20, message = "Đơn vị tính tối đa 20 ký tự")
    private String unit;

    @NotNull(message = "Vui lòng nhập đơn giá")
    @Positive(message = "Đơn giá phải lớn hơn 0")
    private BigDecimal unitPrice;

    @NotNull(message = "Vui lòng nhập thời gian xử lý dự kiến")
    @Positive(message = "Thời gian xử lý phải lớn hơn 0")
    private Integer processingHours;

    // Không gửi thì mặc định là true (đang cung cấp)
    private Boolean active;
}
