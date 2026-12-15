package com.kiettran.cuoikiweb.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Sửa hồ sơ: chỉ sửa họ tên và địa chỉ, không sửa SĐT (R5). */
public record UpdateProfileRequest(

        @NotBlank(message = "Vui lòng nhập họ tên")
        @Size(max = 100, message = "Họ tên tối đa 100 ký tự")
        String fullName,

        @Size(max = 255, message = "Địa chỉ tối đa 255 ký tự")
        String address
) {
}
