package com.kiettran.cuoikiweb.controller;

import com.kiettran.cuoikiweb.dto.MessageResponse;
import com.kiettran.cuoikiweb.dto.SlotRequest;
import com.kiettran.cuoikiweb.dto.SlotResponse;
import com.kiettran.cuoikiweb.service.SlotService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

/**
 * Khung nhận đồ.
 * GET: công khai. POST, PUT, DELETE: chỉ STAFF (khai báo trong SecurityConfig).
 */
@RestController
@RequestMapping("/api/slots")
public class SlotController {

    private final SlotService slotService;

    public SlotController(SlotService slotService) {
        this.slotService = slotService;
    }

    // GET /api/slots?from=2026-12-15&to=2026-12-21
    // @DateTimeFormat: cho Spring biết chuỗi trên URL có dạng yyyy-MM-dd
    @GetMapping
    public List<SlotResponse> list(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return slotService.list(from, to);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SlotResponse create(@Valid @RequestBody SlotRequest request) {
        return slotService.create(request);
    }

    @PutMapping("/{id}")
    public SlotResponse update(@PathVariable Long id, @Valid @RequestBody SlotRequest request) {
        return slotService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public MessageResponse delete(@PathVariable Long id) {
        slotService.delete(id);
        return new MessageResponse("Đã xóa khung nhận đồ");
    }
}
