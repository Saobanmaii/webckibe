package com.kiettran.cuoikiweb.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Dữ liệu FE gửi lên khi đăng ký (R1).
 * Không có trường "role": server luôn tự gán CUSTOMER (R2).
 *
 * Các annotation @NotBlank, @Pattern... chỉ có tác dụng khi Controller ghi @Valid trước @RequestBody.
 * Sai → GlobalExceptionHandler trả 400 kèm "errors": { tên trường: message }.
 */
@Getter
@Setter
@NoArgsConstructor
public class RegisterRequest {
    @NotBlank(message = "Vui lòng nhập số điện thoại")
    @Pattern(regexp = "^0\\d{9}$", message = "Số điện thoại phải gồm 10 chữ số, bắt đầu bằng 0")
    private String phone;
    @NotBlank(message = "Vui lòng nhập mật khẩu")
    @Size(min = 6, max = 50, message = "Mật khẩu phải có từ 6 đến 50 ký tự")
    private String password;
    @NotBlank(message = "Vui lòng nhập họ tên")
    @Size(max = 100, message = "Họ tên tối đa 100 ký tự")
    private String fullName;
    @Size(max = 255, message = "Địa chỉ tối đa 255 ký tự")
    private String address;
}
