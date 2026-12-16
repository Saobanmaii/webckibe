package com.kiettran.cuoikiweb.exception;

/**
 * Lỗi 404: không tìm thấy dữ liệu theo id.
 * VD: throw new NotFoundException("Không tìm thấy đơn");
 * → GlobalExceptionHandler bắt và trả JSON { "status": 404, "message": "Không tìm thấy đơn", ... }
 */
public class NotFoundException extends RuntimeException {

    public NotFoundException(String message) {
        super(message); // lưu lý do lỗi, lấy lại bằng getMessage()
    }
}
