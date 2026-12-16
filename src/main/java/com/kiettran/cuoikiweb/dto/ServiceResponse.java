package com.kiettran.cuoikiweb.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import com.kiettran.cuoikiweb.entity.LaundryService;

import java.math.BigDecimal;

/** Thông tin 1 dịch vụ trả về FE. */
@Getter
@AllArgsConstructor
public class ServiceResponse {
    private Long id;
    private String code;
    private String name;
    private String category;
    private String unit;
    private BigDecimal unitPrice;
    private int processingHours;
    private boolean active;

    public static ServiceResponse from(LaundryService s) {
        return new ServiceResponse(s.getId(), s.getCode(), s.getName(), s.getCategory(), s.getUnit(),
                s.getUnitPrice(), s.getProcessingHours(), s.isActive());
    }
}
