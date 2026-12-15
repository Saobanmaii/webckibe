package com.kiettran.cuoikiweb.controller;

import com.kiettran.cuoikiweb.dto.*;
import com.kiettran.cuoikiweb.entity.User;
import com.kiettran.cuoikiweb.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/**
 * API xác thực. Controller chỉ nhận request → gọi Service → trả kết quả.
 * Quy tắc nghiệp vụ đều nằm trong Service.
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    // POST /api/auth/register — công khai
    // @Valid: kiểm tra dữ liệu theo các annotation trong RegisterRequest, sai → 400
    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse register(@Valid @RequestBody RegisterRequest request) {
        return authService.register(request);
    }

    // POST /api/auth/login — công khai
    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    // POST /api/auth/logout — cần đăng nhập
    // @AuthenticationPrincipal: lấy user mà JwtAuthFilter đã gắn vào từ token
    @PostMapping("/logout")
    public MessageResponse logout(@AuthenticationPrincipal User currentUser) {
        authService.logout(currentUser.getId());
        return new MessageResponse("Đã đăng xuất");
    }
}
