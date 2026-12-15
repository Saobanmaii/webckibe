package com.kiettran.cuoikiweb.dto;

/** Phản hồi đơn giản chỉ có 1 câu thông báo. VD: { "message": "Đã đăng xuất" } */
public record MessageResponse(String message) {
}
