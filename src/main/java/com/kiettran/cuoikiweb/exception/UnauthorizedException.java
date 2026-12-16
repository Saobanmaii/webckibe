package com.kiettran.cuoikiweb.exception;

/**
 * Lỗi 401: chưa đăng nhập hoặc sai số điện thoại / mật khẩu.
 * VD: throw new UnauthorizedException("Số điện thoại hoặc mật khẩu không đúng");
 * → GlobalExceptionHandler bắt và trả JSON { "status": 401, "message": "Số điện thoại hoặc mật khẩu không đúng", ... }
 */
public class UnauthorizedException extends RuntimeException {

    public UnauthorizedException(String message) {
        super(message); // lưu lý do lỗi, lấy lại bằng getMessage()
    }
}
