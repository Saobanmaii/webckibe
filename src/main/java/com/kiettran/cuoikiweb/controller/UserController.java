package com.kiettran.cuoikiweb.controller;

import com.kiettran.cuoikiweb.dto.UpdateProfileRequest;
import com.kiettran.cuoikiweb.dto.UserResponse;
import com.kiettran.cuoikiweb.entity.User;
import com.kiettran.cuoikiweb.service.UserService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/** Hồ sơ cá nhân của người đang đăng nhập. */
@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // GET /api/users/me
    @GetMapping("/me")
    public UserResponse getMe(@AuthenticationPrincipal User currentUser) {
        return userService.getProfile(currentUser.getId());
    }

    // PUT /api/users/me
    @PutMapping("/me")
    public UserResponse updateMe(@AuthenticationPrincipal User currentUser,
                                 @Valid @RequestBody UpdateProfileRequest request) {
        return userService.updateProfile(currentUser.getId(), request);
    }
}
