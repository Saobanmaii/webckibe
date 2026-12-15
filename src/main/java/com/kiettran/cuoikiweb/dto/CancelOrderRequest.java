package com.kiettran.cuoikiweb.dto;

import jakarta.validation.constraints.Size;

/** Khách hủy đơn, lý do không bắt buộc. */
public record CancelOrderRequest(

        @Size(max = 500, message = "Lý do tối đa 500 ký tự")
        String reason
) {
}
