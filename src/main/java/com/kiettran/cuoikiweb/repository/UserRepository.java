package com.kiettran.cuoikiweb.repository;

import com.kiettran.cuoikiweb.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/**
 * Truy vấn bảng users.
 *
 * Chỉ cần "extends JpaRepository<User, Long>" (User = entity, Long = kiểu của id)
 * là Spring tự tạo sẵn các hàm: save, findById, findAll, deleteById, count...
 * Không cần viết class cài đặt.
 */
public interface UserRepository extends JpaRepository<User, Long> {

    // Spring đọc TÊN HÀM để tự sinh câu SQL:
    // findByPhone → SELECT * FROM users WHERE phone = ?
    // Optional: có thể tìm thấy hoặc không (tránh trả về null).
    // Dùng khi đăng nhập: tìm user theo số điện thoại.
    Optional<User> findByPhone(String phone);

    // existsByPhone → kiểm tra có dòng nào có phone = ? hay không (trả true/false).
    // Dùng khi đăng ký: chặn trùng số điện thoại (R1).
    boolean existsByPhone(String phone);

    // Có user KHÁC (id khác) đang dùng số này không? Dùng khi sửa hồ sơ đổi số điện thoại.
    boolean existsByPhoneAndIdNot(String phone, Long id);
}
