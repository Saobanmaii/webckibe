package com.kiettran.cuoikiweb.exception;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.Map;

/**
 * Dạng JSON chung cho MỌI lỗi trả về FE.
 *
 * VD: { "status": 400, "message": "Dữ liệu không hợp lệ",
 *       "errors": { "phone": "Số điện thoại phải gồm 10 chữ số" }, "timestamp": "..." }
 *
 * "errors" chỉ có khi lỗi kiểm tra form; các lỗi khác thì errors = null
 * và nhờ @JsonInclude(NON_NULL) nên trường này bị ẩn khỏi JSON.
 */
@Getter
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ApiError {
    private int status;                  // mã HTTP: 400, 401, 403, 404, 409, 500
    private String message;              // lý do chung, FE hiện ở đầu form
    private Map<String, String> errors;  // lý do từng ô: tên trường → lỗi
    private LocalDateTime timestamp;     // thời điểm xảy ra lỗi

    public ApiError(int status, String message, Map<String, String> errors) {
        this.status = status;
        this.message = message;
        this.errors = errors;
        this.timestamp = LocalDateTime.now();
    }
}
