package com.kiettran.cuoikiweb.controller;

import com.kiettran.cuoikiweb.dto.StatsResponse;
import com.kiettran.cuoikiweb.service.StatsService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Thống kê – chỉ STAFF. */
@RestController
@RequestMapping("/api/staff/stats")
public class StatsController {

    private final StatsService statsService;

    public StatsController(StatsService statsService) {
        this.statsService = statsService;
    }

    // GET /api/staff/stats?year=2026 (không truyền year → năm hiện tại)
    @GetMapping
    public StatsResponse getStats(@RequestParam(required = false) Integer year) {
        return statsService.getStats(year);
    }
}
