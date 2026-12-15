package com.kiettran.cuoikiweb.repository;

import com.kiettran.cuoikiweb.entity.LaundryService;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/** Truy vấn bảng laundry_services (dịch vụ / bảng giá). */
public interface LaundryServiceRepository extends JpaRepository<LaundryService, Long> {

    // Tìm TẤT CẢ dịch vụ (kể cả đã ngừng) có tên chứa từ khóa, không phân biệt hoa thường.
    // → SELECT * FROM laundry_services WHERE LOWER(name) LIKE LOWER('%keyword%') ORDER BY id
    // Nếu keyword = "" thì lấy hết.
    // Dùng cho màn hình quản lý của nhân viên.
    List<LaundryService> findByNameContainingIgnoreCaseOrderByIdAsc(String keyword);

    // Giống hàm trên nhưng chỉ lấy dịch vụ ĐANG CUNG CẤP (active = true).
    // Dùng cho bảng giá của khách (R12).
    List<LaundryService> findByActiveTrueAndNameContainingIgnoreCaseOrderByIdAsc(String keyword);

    // Khi THÊM dịch vụ: kiểm tra mã đã tồn tại chưa (R6).
    boolean existsByCode(String code);

    // Khi SỬA dịch vụ: kiểm tra mã có trùng với dịch vụ KHÁC không
    // (bỏ qua chính dịch vụ đang sửa, nên mới có "AndIdNot").
    boolean existsByCodeAndIdNot(String code, Long id);
}
