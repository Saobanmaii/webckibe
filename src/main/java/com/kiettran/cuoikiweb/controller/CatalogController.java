package com.kiettran.cuoikiweb.controller;

import com.kiettran.cuoikiweb.dto.ServiceRequest;
import com.kiettran.cuoikiweb.dto.ServiceResponse;
import com.kiettran.cuoikiweb.service.CatalogService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Dịch vụ / bảng giá.
 * GET: công khai. POST, PUT: chỉ STAFF (khai báo trong SecurityConfig).
 */
@RestController
@RequestMapping("/api/services")
public class CatalogController {

    private final CatalogService catalogService;

    public CatalogController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    // GET /api/services?keyword=giặt&includeInactive=false&category=Giặt sấy
    // @RequestParam(required = false): tham số không bắt buộc
    @GetMapping
    public List<ServiceResponse> search(@RequestParam(required = false) String keyword,
                                        @RequestParam(defaultValue = "false") boolean includeInactive,
                                        @RequestParam(required = false) String category) {
        return catalogService.search(keyword, includeInactive, category);
    }

    // POST /api/services
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ServiceResponse create(@Valid @RequestBody ServiceRequest request) {
        return catalogService.create(request);
    }

    // PUT /api/services/{id}   VD: /api/services/3 → id = 3
    @PutMapping("/{id}")
    public ServiceResponse update(@PathVariable Long id, @Valid @RequestBody ServiceRequest request) {
        return catalogService.update(id, request);
    }
}
