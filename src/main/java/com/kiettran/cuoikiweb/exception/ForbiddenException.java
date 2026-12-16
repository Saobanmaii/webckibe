package com.kiettran.cuoikiweb.exception;

/**
 * Lỗi 403: đã đăng nhập nhưng không có quyền (VD xem đơn của người khác).
 * VD: throw new ForbiddenException("Bạn không có quyền xem đơn này");
 * → GlobalExceptionHandler bắt và trả JSON { "status": 403, "message": "Bạn không có quyền xem đơn này", ... }
 */
public class ForbiddenException extends RuntimeException {

    public ForbiddenException(String message) {
        super(message); // lưu lý do lỗi, lấy lại bằng getMessage()
    }
}
