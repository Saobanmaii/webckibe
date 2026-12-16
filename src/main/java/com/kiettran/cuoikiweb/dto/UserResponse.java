package com.kiettran.cuoikiweb.dto;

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
public record UserResponse(Long id, String phone, String fullName, String address, Role role,
                           LocalDateTime createdAt) {

    // Chuyển entity → DTO
    public static UserResponse from(User user) {
        return new UserResponse(user.getId(), user.getPhone(), user.getFullName(), user.getAddress(),
                user.getRole(), user.getCreatedAt());
    }
}
