package com.kiettran.cuoikiweb.exception;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.HttpMediaTypeNotSupportedException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Bắt lỗi cho TẤT CẢ controller ở 1 chỗ, rồi đổi thành JSON dạng ApiError.
 *
 * Nhờ class này, Controller/Service không cần try-catch:
 * cứ "throw new ConflictException("...")" (hoặc NotFound, Forbidden...) là FE nhận được JSON có lý do rõ ràng.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    // 1. Các lỗi nghiệp vụ mình tự ném trong Service – mỗi loại 1 mã HTTP
    @ExceptionHandler(BadRequestException.class)
    public ResponseEntity<ApiError> handleBadRequest(BadRequestException e) {
        return build(HttpStatus.BAD_REQUEST, e.getMessage(), null);          // 400
    }

    @ExceptionHandler(UnauthorizedException.class)
    public ResponseEntity<ApiError> handleUnauthorized(UnauthorizedException e) {
        return build(HttpStatus.UNAUTHORIZED, e.getMessage(), null);         // 401
    }

    @ExceptionHandler(ForbiddenException.class)
    public ResponseEntity<ApiError> handleForbidden(ForbiddenException e) {
        return build(HttpStatus.FORBIDDEN, e.getMessage(), null);            // 403
    }

    @ExceptionHandler(NotFoundException.class)
    public ResponseEntity<ApiError> handleNotFoundData(NotFoundException e) {
        return build(HttpStatus.NOT_FOUND, e.getMessage(), null);            // 404
    }

    @ExceptionHandler(ConflictException.class)
    public ResponseEntity<ApiError> handleConflict(ConflictException e) {
        return build(HttpStatus.CONFLICT, e.getMessage(), null);             // 409
    }

    // 2. Lỗi kiểm tra dữ liệu (@Valid + @NotBlank, @Pattern... trong DTO)
    //    → gom thành map: tên trường → lý do, để FE hiện lỗi dưới từng ô nhập.
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiError> handleValidation(MethodArgumentNotValidException e) {
        Map<String, String> errors = new LinkedHashMap<>();
        for (FieldError fieldError : e.getBindingResult().getFieldErrors()) {
            // putIfAbsent: mỗi trường chỉ lấy 1 lỗi đầu tiên
            errors.putIfAbsent(fieldError.getField(), fieldError.getDefaultMessage());
        }
        return build(HttpStatus.BAD_REQUEST, "Dữ liệu không hợp lệ", errors);
    }

    // 3. JSON gửi lên sai định dạng (VD: thiếu dấu ngoặc, ngày "abc", trạng thái không tồn tại)
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ApiError> handleNotReadable(HttpMessageNotReadableException e) {
        return build(HttpStatus.BAD_REQUEST,
                "Dữ liệu gửi lên không đúng định dạng (kiểm tra lại JSON, số, ngày giờ, trạng thái)", null);
    }

    // 4. Tham số trên URL sai kiểu (VD: /api/orders/abc trong khi id phải là số)
    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ApiError> handleTypeMismatch(MethodArgumentTypeMismatchException e) {
        return build(HttpStatus.BAD_REQUEST, "Tham số '" + e.getName() + "' không hợp lệ", null);
    }

    // 5. Gọi đường dẫn không tồn tại
    @ExceptionHandler(NoResourceFoundException.class)
    public ResponseEntity<ApiError> handleNotFound(NoResourceFoundException e) {
        return build(HttpStatus.NOT_FOUND, "Không tìm thấy đường dẫn", null);
    }

    // 6. Sai phương thức (VD: gọi GET vào API chỉ nhận POST)
    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public ResponseEntity<ApiError> handleMethodNotSupported(HttpRequestMethodNotSupportedException e) {
        return build(HttpStatus.METHOD_NOT_ALLOWED, "Phương thức " + e.getMethod() + " không được hỗ trợ", null);
    }

    // 7. Không gửi Content-Type: application/json
    @ExceptionHandler(HttpMediaTypeNotSupportedException.class)
    public ResponseEntity<ApiError> handleMediaType(HttpMediaTypeNotSupportedException e) {
        return build(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "Dữ liệu phải gửi dạng JSON (Content-Type: application/json)", null);
    }

    // 8. Vi phạm ràng buộc DB (lưới an toàn, bình thường Service đã kiểm tra trước)
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ApiError> handleDataIntegrity(DataIntegrityViolationException e) {
        return build(HttpStatus.CONFLICT, "Dữ liệu bị trùng hoặc vi phạm ràng buộc", null);
    }

    // 9. Mọi lỗi còn lại (lỗi code) → 500, in chi tiết ra console để sửa
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiError> handleOther(Exception e) {
        log.error("Lỗi không mong muốn", e);
        return build(HttpStatus.INTERNAL_SERVER_ERROR, "Lỗi hệ thống, vui lòng thử lại sau", null);
    }

    private ResponseEntity<ApiError> build(HttpStatus status, String message, Map<String, String> errors) {
        return ResponseEntity.status(status).body(new ApiError(status.value(), message, errors));
    }
}
