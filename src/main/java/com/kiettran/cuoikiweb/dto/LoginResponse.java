package com.kiettran.cuoikiweb.dto;

/** Kết quả đăng nhập: token để FE lưu lại + thông tin người dùng (FE dùng role để chọn giao diện). */
public record LoginResponse(String token, UserResponse user) {
}
