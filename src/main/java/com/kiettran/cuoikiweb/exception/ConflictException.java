package com.kiettran.cuoikiweb.exception;

/**
 * Lỗi 409: xung đột nghiệp vụ (trùng SĐT, khung đầy, sai bước trạng thái...).
 * VD: throw new ConflictException("Số điện thoại đã được đăng ký");
 * → GlobalExceptionHandler bắt và trả JSON { "status": 409, "message": "Số điện thoại đã được đăng ký", ... }
 */
public class ConflictException extends RuntimeException {

    public ConflictException(String message) {
        super(message); // lưu lý do lỗi, lấy lại bằng getMessage()
    }
}
