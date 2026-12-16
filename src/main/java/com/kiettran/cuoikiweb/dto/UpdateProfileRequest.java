package com.kiettran.cuoikiweb.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Sửa hồ sơ (R5): họ tên, số điện thoại, địa chỉ.
 * Đổi số điện thoại thì lần sau đăng nhập bằng số mới (token đang dùng vẫn hợp lệ vì token lưu id, không lưu SĐT).
 */
public record UpdateProfileRequest(

        @NotBlank(message = "Vui lòng nhập họ tên")
        @Size(max = 100, message = "Họ tên tối đa 100 ký tự")
        String fullName,

        @NotBlank(message = "Vui lòng nhập số điện thoại")
        @Pattern(regexp = "^0\\d{9}$", message = "Số điện thoại phải gồm 10 chữ số, bắt đầu bằng 0")
        String phone,

        @Size(max = 255, message = "Địa chỉ tối đa 255 ký tự")
        String address
) {
}
