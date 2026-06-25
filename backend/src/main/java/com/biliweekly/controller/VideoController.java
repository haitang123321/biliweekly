package com.biliweekly.controller;

import com.biliweekly.dto.ApiResponse;
import com.biliweekly.dto.VideoDTO;
import com.biliweekly.dto.WeekOptionDTO;
import com.biliweekly.dto.WeeklyImportRequest;
import com.biliweekly.dto.WeeklyImportResponse;
import com.biliweekly.dto.WeeklyImportTaskDTO;
import com.biliweekly.entity.Video;
import com.biliweekly.service.WeeklyImportTaskService;
import com.biliweekly.service.VideoService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/videos")
public class VideoController {
    private static final List<String> CATEGORY_SENTINELS = List.of("全部分区", "全部分类");

    private final VideoService videoService;
    private final WeeklyImportTaskService weeklyImportTaskService;

    public VideoController(VideoService videoService, WeeklyImportTaskService weeklyImportTaskService) {
        this.videoService = videoService;
        this.weeklyImportTaskService = weeklyImportTaskService;
    }

    @GetMapping
    public ApiResponse<List<VideoDTO>> list(@RequestParam(required = false, name = "category") String categoryGroup,
                                            @RequestParam(required = false) Integer weekId,
                                            @RequestParam(required = false) Boolean watched,
                                            @RequestParam(required = false) Boolean notInterested,
                                            @RequestParam(required = false) String q,
                                            @RequestParam(required = false) String interestState,
                                            @RequestParam(defaultValue = "sql_like") String searchMode,
                                            @RequestParam(defaultValue = "0") int page,
                                            @RequestParam(defaultValue = "50") int size) {
        return videoService.listVideos(normalizeCategoryGroup(categoryGroup), weekId, watched, notInterested, q, interestState, searchMode, page, size);
    }

    @GetMapping("/{id}")
    public ApiResponse<VideoDTO> getDetail(@PathVariable Long id) {
        return videoService.getVideoDetail(id);
    }

    @PutMapping("/mark/{videoId}")
    public ApiResponse<Void> updateMark(@PathVariable Long videoId,
                                        @RequestBody Map<String, Object> markData) {
        return videoService.updateVideoMark(videoId, markData);
    }

    @PostMapping("/{videoId}/click-through")
    public ApiResponse<Void> recordClickThrough(@PathVariable Long videoId) {
        return videoService.recordVideoClick(videoId);
    }

    @GetMapping("/week/{weekNumber}")
    public ApiResponse<List<VideoDTO>> getByWeek(@PathVariable Integer weekNumber,
                                                 @RequestParam(defaultValue = "0") int page,
                                                 @RequestParam(defaultValue = "50") int size) {
        return videoService.listVideos(null, weekNumber, null, null, null, null, "sql_like", page, size);
    }

    @PostMapping
    public ApiResponse<VideoDTO> create(@RequestBody Video video) {
        return videoService.createVideo(video);
    }

    @PostMapping("/import-weekly")
    public ApiResponse<WeeklyImportResponse> importWeekly(@RequestBody WeeklyImportRequest request) {
        return videoService.importWeekly(request);
    }

    @GetMapping("/import-tasks")
    public ApiResponse<List<WeeklyImportTaskDTO>> getImportTasks(@RequestParam(defaultValue = "0") int page,
                                                                 @RequestParam(defaultValue = "20") int size) {
        return weeklyImportTaskService.listTasks(page, size);
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        return videoService.deleteVideo(id);
    }

    @GetMapping("/categories")
    public ApiResponse<List<String>> getCategories() {
        return videoService.getCategories();
    }

    @GetMapping("/categories/raw")
    public ApiResponse<List<String>> getRawCategories() {
        return videoService.getRawCategories();
    }

    @GetMapping("/weeks")
    public ApiResponse<List<WeekOptionDTO>> getWeeks(@RequestParam(defaultValue = "0") int page,
                                                     @RequestParam(defaultValue = "50") int size) {
        return videoService.getWeeks(page, size);
    }

    private String normalizeCategoryGroup(String rawCategoryGroup) {
        if (rawCategoryGroup == null) {
            return null;
        }

        String normalized = rawCategoryGroup.trim();
        if (normalized.isEmpty() || CATEGORY_SENTINELS.contains(normalized)) {
            return null;
        }

        return normalized;
    }
}
