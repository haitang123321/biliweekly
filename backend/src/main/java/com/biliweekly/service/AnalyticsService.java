package com.biliweekly.service;

import com.biliweekly.dto.AnalyticsBucketDTO;
import com.biliweekly.dto.AnalyticsOverviewDTO;
import com.biliweekly.dto.ApiResponse;
import com.biliweekly.repository.UserMarkRepository;
import com.biliweekly.repository.VideoCategorySnapshotRepository;
import com.biliweekly.repository.VideoRepository;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AnalyticsService {

    private final VideoRepository videoRepository;
    private final UserMarkRepository userMarkRepository;
    private final VideoCategorySnapshotRepository snapshotRepository;

    public AnalyticsService(VideoRepository videoRepository,
                            UserMarkRepository userMarkRepository,
                            VideoCategorySnapshotRepository snapshotRepository) {
        this.videoRepository = videoRepository;
        this.userMarkRepository = userMarkRepository;
        this.snapshotRepository = snapshotRepository;
    }

    @Cacheable(value = "analyticsOverview", key = "'default'")
    public ApiResponse<AnalyticsOverviewDTO> overview() {
        AnalyticsOverviewDTO dto = new AnalyticsOverviewDTO();
        dto.totalVideos = videoRepository.count();
        dto.watchedVideos = userMarkRepository.countWatched();
        dto.unwatchedVideos = Math.max(0L, dto.totalVideos - dto.watchedVideos);
        dto.notInterestedVideos = userMarkRepository.countNotInterested();
        dto.favoritedVideos = userMarkRepository.countFavorited();
        dto.latestWeekNumber = videoRepository.findLatestWeekNumber();
        return new ApiResponse<>(dto);
    }

    @Cacheable(value = "analyticsCategories", key = "'default'")
    public ApiResponse<List<AnalyticsBucketDTO>> categoryDistribution() {
        List<AnalyticsBucketDTO> items = snapshotRepository.aggregateByPrimaryGroup().stream()
                .map(row -> new AnalyticsBucketDTO(String.valueOf(row[0]), ((Number) row[1]).longValue()))
                .toList();
        return new ApiResponse<>(items, items.size());
    }

    @Cacheable(value = "analyticsWeeks", key = "'default'")
    public ApiResponse<List<AnalyticsBucketDTO>> weekTrend() {
        List<AnalyticsBucketDTO> items = videoRepository.aggregateByWeek().stream()
                .map(row -> new AnalyticsBucketDTO("第" + row[0] + "期", ((Number) row[1]).longValue()))
                .toList();
        return new ApiResponse<>(items, items.size());
    }

    @Cacheable(value = "analyticsAuthors", key = "#limit")
    public ApiResponse<List<AnalyticsBucketDTO>> topAuthors(int limit) {
        List<AnalyticsBucketDTO> items = videoRepository.aggregateByAuthor(PageRequest.of(0, limit)).stream()
                .map(row -> new AnalyticsBucketDTO(String.valueOf(row[0]), ((Number) row[1]).longValue()))
                .toList();
        return new ApiResponse<>(items, items.size());
    }
}
