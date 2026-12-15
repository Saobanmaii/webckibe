package com.kiettran.cuoikiweb.exception;

import com.fasterxml.jackson.annotation.JsonInclude;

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
 *
 * "record" = class chỉ chứa dữ liệu, Java tự tạo constructor + getter.
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record ApiError(int status, String message, Map<String, String> errors, LocalDateTime timestamp) {

    public ApiError(int status, String message, Map<String, String> errors) {
        this(status, message, errors, LocalDateTime.now());
    }
}
