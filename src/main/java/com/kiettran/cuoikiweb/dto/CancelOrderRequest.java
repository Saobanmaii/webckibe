package com.kiettran.cuoikiweb.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.Size;

/** Khách hủy đơn, lý do không bắt buộc. */
@Getter
@Setter
@NoArgsConstructor
public class CancelOrderRequest {
    @Size(max = 500, message = "Lý do tối đa 500 ký tự")
    private String reason;
}
