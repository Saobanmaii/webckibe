package com.kiettran.cuoikiweb.exception;

import org.springframework.http.HttpStatus;

/**
 * Lỗi nghiệp vụ do chính mình chủ động ném ra.
 *
 * Cách dùng trong Service:
 *   throw new ApiException(HttpStatus.CONFLICT, "Số điện thoại đã được đăng ký");
 *
 * GlobalExceptionHandler sẽ bắt lỗi này và trả về JSON:
 *   { "status": 409, "message": "Số điện thoại đã được đăng ký", ... }
 * → FE chỉ việc hiển thị "message" (đề yêu cầu hiển thị lý do khi bị từ chối).
 */
public class ApiException extends RuntimeException {

    // Mã HTTP muốn trả về: 400, 403, 404, 409...
    private final HttpStatus status;

    public ApiException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() {
        return status;
    }
}
