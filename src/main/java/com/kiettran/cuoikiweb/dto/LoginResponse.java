package com.kiettran.cuoikiweb.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

/** Kết quả đăng nhập: token để FE lưu lại + thông tin người dùng (FE dùng role để chọn giao diện). */
@Getter
@AllArgsConstructor
public class LoginResponse {
    private String token;
    private UserResponse user;
}
