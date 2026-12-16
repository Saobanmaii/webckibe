package com.kiettran.cuoikiweb.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

/** Bảng laundry_services: một dịch vụ trong bảng giá (giặt thường, giặt khô...). */
@Entity
@Table(name = "laundry_services")
@Getter
@Setter
@NoArgsConstructor
public class LaundryService {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 20)
    private String code;

    @Column(nullable = false, length = 100)
    private String name;

    /** Nhóm dịch vụ để khách lọc cho nhanh. VD "Giặt sấy", "Giặt khô", "Chăn ga gối". Có thể để trống. */
    @Column(length = 50)
    private String category;

    /** Đơn vị tính: kg, cái, bộ... */
    @Column(nullable = false, length = 20)
    private String unit;

    /** Đơn giá HIỆN HÀNH. Tiền dùng BigDecimal, không dùng double để tránh sai số. */
    @Column(nullable = false, precision = 12, scale = 0)
    private BigDecimal unitPrice;

    /** Thời gian xử lý dự kiến (giờ). */
    @Column(nullable = false)
    private int processingHours;

    /** false = ngừng cung cấp: không đặt mới được nhưng đơn cũ vẫn hiển thị (R7). */
    @Column(nullable = false)
    private boolean active = true;
}
