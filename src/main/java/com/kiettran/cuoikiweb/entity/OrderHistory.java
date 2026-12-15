package com.kiettran.cuoikiweb.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

/** Bảng order_histories: mỗi lần đơn đổi trạng thái thì thêm 1 dòng (R18). */
@Entity
@Table(name = "order_histories")
@Getter
@Setter
@NoArgsConstructor
public class OrderHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "order_id")
    private ServiceOrder order;

    /** Trạng thái MỚI sau lần đổi này. */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private OrderStatus status;

    @Column(length = 500)
    private String note;

    /** Người thực hiện (khách khi đặt/hủy, nhân viên khi chuyển bước). */
    @ManyToOne(optional = false)
    @JoinColumn(name = "changed_by_id")
    private User changedBy;

    @Column(nullable = false)
    private LocalDateTime changedAt = LocalDateTime.now();
}
