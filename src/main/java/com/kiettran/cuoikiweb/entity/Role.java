package com.kiettran.cuoikiweb.entity;

/**
 * Vai trò người dùng.
 * Spring Security sẽ hiểu thành quyền "ROLE_CUSTOMER", "ROLE_STAFF" (xem JwtAuthFilter).
 * Muốn thêm vai trò mới (VD ADMIN): thêm vào đây rồi khai báo URL trong SecurityConfig.
 */
public enum Role {
    CUSTOMER,
    STAFF
}
