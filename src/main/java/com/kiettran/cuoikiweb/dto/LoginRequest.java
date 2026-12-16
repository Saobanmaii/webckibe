package com.kiettran.cuoikiweb.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.NotBlank;

/** Dữ liệu FE gửi lên khi đăng nhập. */
@Getter
@Setter
@NoArgsConstructor
public class LoginRequest {
    @NotBlank(message = "Vui lòng nhập số điện thoại")
    private String phone;
    @NotBlank(message = "Vui lòng nhập mật khẩu")
    private String password;
}
