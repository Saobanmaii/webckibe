package com.kiettran.cuoikiweb.dto;

import jakarta.validation.constraints.NotBlank;

/** Dữ liệu FE gửi lên khi đăng nhập. */
public record LoginRequest(

        @NotBlank(message = "Vui lòng nhập số điện thoại")
        String phone,

        @NotBlank(message = "Vui lòng nhập mật khẩu")
        String password
) {
}
