package com.kiettran.cuoikiweb.dto;

import com.kiettran.cuoikiweb.entity.LaundryService;

import java.math.BigDecimal;

/** Thông tin 1 dịch vụ trả về FE. */
public record ServiceResponse(Long id, String code, String name, String category, String unit,
                              BigDecimal unitPrice, int processingHours, boolean active) {

    public static ServiceResponse from(LaundryService s) {
        return new ServiceResponse(s.getId(), s.getCode(), s.getName(), s.getCategory(), s.getUnit(),
                s.getUnitPrice(), s.getProcessingHours(), s.isActive());
    }
}
