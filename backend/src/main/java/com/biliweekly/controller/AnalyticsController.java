package com.biliweekly.controller;

import com.biliweekly.dto.AnalyticsBucketDTO;
import com.biliweekly.dto.AnalyticsOverviewDTO;
import com.biliweekly.dto.ApiResponse;
import com.biliweekly.service.AnalyticsService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/overview")
    public ApiResponse<AnalyticsOverviewDTO> overview() {
        return analyticsService.overview();
    }

    @GetMapping("/category-distribution")
    public ApiResponse<List<AnalyticsBucketDTO>> categoryDistribution() {
        return analyticsService.categoryDistribution();
    }

    @GetMapping("/week-trend")
    public ApiResponse<List<AnalyticsBucketDTO>> weekTrend() {
        return analyticsService.weekTrend();
    }

    @GetMapping("/top-authors")
    public ApiResponse<List<AnalyticsBucketDTO>> topAuthors(@RequestParam(defaultValue = "5") int limit) {
        return analyticsService.topAuthors(limit);
    }
}
