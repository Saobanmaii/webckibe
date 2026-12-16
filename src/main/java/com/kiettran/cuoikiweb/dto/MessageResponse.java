package com.kiettran.cuoikiweb.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

/** Phản hồi đơn giản chỉ có 1 câu thông báo. VD: { "message": "Đã đăng xuất" } */
@Getter
@AllArgsConstructor
public class MessageResponse {
    private String message;
}
