package com.kiettran.cuoikiweb.service;

import com.kiettran.cuoikiweb.dto.ServiceRequest;
import com.kiettran.cuoikiweb.dto.ServiceResponse;
import com.kiettran.cuoikiweb.entity.LaundryService;
import com.kiettran.cuoikiweb.exception.ApiException;
import com.kiettran.cuoikiweb.repository.LaundryServiceRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

/** Quản lý dịch vụ / bảng giá (R6, R7, R12). */
@Service
public class CatalogService {

    private final LaundryServiceRepository serviceRepository;

    public CatalogService(LaundryServiceRepository serviceRepository) {
        this.serviceRepository = serviceRepository;
    }

    /**
     * Tìm dịch vụ theo tên (+ lọc theo nhóm nếu có).
     * includeInactive = false → chỉ dịch vụ đang cung cấp (bảng giá cho khách)
     * includeInactive = true  → tất cả (màn hình quản lý của nhân viên)
     * category = null/rỗng   → không lọc theo nhóm
     */
    @Transactional(readOnly = true)
    public List<ServiceResponse> search(String keyword, boolean includeInactive, String category) {
        String kw = (keyword == null) ? "" : keyword.trim();

        List<LaundryService> services;
        if (includeInactive) {
            services = serviceRepository.findByNameContainingIgnoreCaseOrderByIdAsc(kw);
        } else {
            services = serviceRepository.findByActiveTrueAndNameContainingIgnoreCaseOrderByIdAsc(kw);
        }

        boolean filterCategory = category != null && !category.isBlank();

        List<ServiceResponse> result = new ArrayList<>();
        for (LaundryService s : services) {
            // Có chọn nhóm mà dịch vụ không thuộc nhóm đó → bỏ qua
            if (filterCategory && !category.trim().equals(s.getCategory())) {
                continue;
            }
            result.add(ServiceResponse.from(s));
        }
        return result;
    }

    @Transactional
    public ServiceResponse create(ServiceRequest request) {
        String code = request.getCode().trim();
        if (serviceRepository.existsByCode(code)) {
            throw new ApiException(HttpStatus.CONFLICT, "Mã dịch vụ đã tồn tại");
        }

        LaundryService service = new LaundryService();
        copyFromRequest(service, request);
        serviceRepository.save(service);
        return ServiceResponse.from(service);
    }

    /** Sửa dịch vụ. Đổi giá không ảnh hưởng đơn cũ vì đơn đã lưu bản sao đơn giá (R17). */
    @Transactional
    public ServiceResponse update(Long id, ServiceRequest request) {
        LaundryService service = getOrThrow(id);

        String code = request.getCode().trim();
        if (serviceRepository.existsByCodeAndIdNot(code, id)) {
            throw new ApiException(HttpStatus.CONFLICT, "Mã dịch vụ đã tồn tại");
        }

        copyFromRequest(service, request);
        serviceRepository.save(service);
        return ServiceResponse.from(service);
    }

    /** Dùng chung cho các Service khác (VD OrderService cần lấy dịch vụ theo id). */
    public LaundryService getOrThrow(Long id) {
        return serviceRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Không tìm thấy dịch vụ"));
    }

    private void copyFromRequest(LaundryService service, ServiceRequest request) {
        service.setCode(request.getCode().trim());
        service.setName(request.getName().trim());
        // Nhóm để trống → lưu null
        String category = request.getCategory();
        service.setCategory(category == null || category.isBlank() ? null : category.trim());
        service.setUnit(request.getUnit().trim());
        service.setUnitPrice(request.getUnitPrice());
        service.setProcessingHours(request.getProcessingHours());
        // Không gửi active thì coi như đang cung cấp
        service.setActive(request.getActive() == null || request.getActive());
    }
}
