package com.kiettran.cuoikiweb.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

/** Bảng users: tài khoản khách hàng và nhân viên. */
@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Số điện thoại, dùng làm tên đăng nhập nên không được trùng. */
    @Column(nullable = false, unique = true, length = 10)
    private String phone;

    /** Mật khẩu ĐÃ BĂM bằng BCrypt (R3), không bao giờ lưu mật khẩu gốc. */
    @Column(nullable = false, length = 100)
    private String password;

    @Column(nullable = false, length = 100)
    private String fullName;

    /** Địa chỉ nhận trả đồ mặc định. */
    @Column(length = 255)
    private String address;

    @Enumerated(EnumType.STRING) // lưu chữ "CUSTOMER"/"STAFF" thay vì số 0/1 cho dễ đọc
    @Column(nullable = false, length = 20)
    private Role role;

    /**
     * Phiên bản token. Mỗi lần đăng xuất tăng 1, nên mọi token cũ (mang số cũ) bị từ chối (R4).
     * Xem giải thích trong docs/02-THIET-KE.md mục 5.
     */
    @Column(nullable = false)
    private int tokenVersion = 0;

    @Column(nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();
}
