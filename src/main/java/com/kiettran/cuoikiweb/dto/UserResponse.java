package com.kiettran.cuoikiweb.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import com.kiettran.cuoikiweb.entity.Role;
import com.kiettran.cuoikiweb.entity.User;

import java.time.LocalDateTime;

/**
 * Thông tin người dùng trả về FE.
 *
 * Vì sao không trả thẳng entity User? Vì User có password (đã băm) và tokenVersion,
 * không được lộ ra ngoài. DTO chỉ chứa đúng những gì FE cần.
 * createdAt: ngày tạo tài khoản (FE hiện "Khách hàng từ 12/2026").
 */
@Getter
@AllArgsConstructor
public class UserResponse {
    private Long id;
    private String phone;
    private String fullName;
    private String address;
    private Role role;
    private LocalDateTime createdAt;

    // Chuyển entity → DTO
    public static UserResponse from(User user) {
        return new UserResponse(user.getId(), user.getPhone(), user.getFullName(), user.getAddress(),
                user.getRole(), user.getCreatedAt());
    }
}
