package com.kiettran.cuoikiweb.exception;

/**
 * Lỗi 400: dữ liệu gửi lên sai logic (VD giờ kết thúc trước giờ bắt đầu).
 * VD: throw new BadRequestException("Giờ kết thúc phải sau giờ bắt đầu");
 * → GlobalExceptionHandler bắt và trả JSON { "status": 400, "message": "Giờ kết thúc phải sau giờ bắt đầu", ... }
 */
public class BadRequestException extends RuntimeException {

    public BadRequestException(String message) {
        super(message); // lưu lý do lỗi, lấy lại bằng getMessage()
    }
}
