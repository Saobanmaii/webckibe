package com.kiettran.cuoikiweb.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

/**
 * Bảng order_items: 1 dòng dịch vụ trong đơn (VD "Giặt thường 2.5 kg").
 *
 * Vì sao lưu lại serviceName, unit, unitPrice khi đã có khóa ngoại service?
 * → Đó là BẢN SAO lúc đặt (R17). Sau này nhân viên đổi giá hay đổi tên dịch vụ
 *   thì đơn cũ vẫn giữ đúng giá khách đã đặt.
 */
@Entity
@Table(name = "order_items")
@Getter
@Setter
@NoArgsConstructor
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "order_id")
    private ServiceOrder order;

    @ManyToOne(optional = false)
    @JoinColumn(name = "service_id")
    private LaundryService service;

    @Column(nullable = false, length = 100)
    private String serviceName;

    @Column(nullable = false, length = 20)
    private String unit;

    /** Đơn giá tại thời điểm đặt. */
    @Column(nullable = false, precision = 12, scale = 0)
    private BigDecimal unitPrice;

    /** Số lượng / khối lượng dự kiến, cho phép số lẻ (VD 2.5 kg). */
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal quantity;

    /** Thành tiền = unitPrice × quantity. */
    @Column(nullable = false, precision = 14, scale = 0)
    private BigDecimal lineTotal;
}
