package com.kiettran.cuoikiweb.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Sửa hồ sơ (R5): họ tên, số điện thoại, địa chỉ.
 * Đổi số điện thoại thì lần sau đăng nhập bằng số mới (token đang dùng vẫn hợp lệ vì token lưu id, không lưu SĐT).
 */
@Getter
@Setter
@NoArgsConstructor
public class UpdateProfileRequest {
    @NotBlank(message = "Vui lòng nhập họ tên")
    @Size(max = 100, message = "Họ tên tối đa 100 ký tự")
    private String fullName;
    @NotBlank(message = "Vui lòng nhập số điện thoại")
    @Pattern(regexp = "^0\\d{9}$", message = "Số điện thoại phải gồm 10 chữ số, bắt đầu bằng 0")
    private String phone;
    @Size(max = 255, message = "Địa chỉ tối đa 255 ký tự")
    private String address;
}
