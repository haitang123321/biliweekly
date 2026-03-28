package com.biliweekly.controller;

import com.biliweekly.dto.ApiResponse;
import com.biliweekly.dto.UserMarkDTO;
import com.biliweekly.dto.VideoDTO;
import com.biliweekly.entity.UserMark;
import com.biliweekly.entity.Video;
import com.biliweekly.entity.VideoCategory;
import com.biliweekly.entity.Weekly;
import com.biliweekly.repository.UserMarkRepository;
import com.biliweekly.repository.VideoCategoryRepository;
import com.biliweekly.repository.VideoRepository;
import com.biliweekly.repository.WeeklyRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/videos")
public class VideoController {

    private final VideoRepository repo;
    private final UserMarkRepository userMarkRepo;
    private final VideoCategoryRepository categoryRepo;
    private final WeeklyRepository weeklyRepo;

    public VideoController(VideoRepository repo,
                           UserMarkRepository userMarkRepo,
                           VideoCategoryRepository categoryRepo,
                           WeeklyRepository weeklyRepo) {
        this.repo = repo;
        this.userMarkRepo = userMarkRepo;
        this.categoryRepo = categoryRepo;
        this.weeklyRepo = weeklyRepo;
    }

    @GetMapping
    @Cacheable(value = "videos", key = "#category + '-' + #watched + '-' + #notInterested + '-' + #page + '-' + #size")
    public ApiResponse<List<VideoDTO>> list(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Boolean watched,
            @RequestParam(required = false) Boolean notInterested,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by(
                        Sort.Order.desc("pubdate").nullsLast(),
                        Sort.Order.desc("id")
                )
        );
        Page<Video> videoPage = repo.findAll(buildVideoFilter(category, watched, notInterested), pageable);

        return new ApiResponse<>(convertToDTOs(videoPage.getContent()), videoPage.getTotalElements());
    }

    @GetMapping("/{id}")
    public VideoDTO getDetail(@PathVariable Long id) {
        Video video = repo.findById(id)
                .orElseThrow(() -> new RuntimeException("视频不存在"));
        return convertToDTOs(Collections.singletonList(video)).get(0);
    }

    @PutMapping("/mark/{videoId}")
    @CacheEvict(value = "videos", allEntries = true)
    public ApiResponse updateMark(
            @PathVariable Long videoId,
            @RequestBody Map<String, Object> markData) {

        UserMark userMark = userMarkRepo.findByVideoId(videoId)
                .orElse(new UserMark());

        userMark.videoId = videoId;

        if (markData.containsKey("watched")) {
            userMark.watched = (Boolean) markData.get("watched");
        }

        if (markData.containsKey("not_interested")) {
            userMark.notInterested = (Boolean) markData.get("not_interested");
        }

        if (markData.containsKey("note")) {
            userMark.note = (String) markData.get("note");
        }

        userMarkRepo.save(userMark);

        return new ApiResponse("success", "视频标记已更新");
    }

    @GetMapping("/week/{weekNumber}")
    public List<VideoDTO> getByWeek(@PathVariable Integer weekNumber) {
        return convertToDTOs(repo.findByWeekNumber(weekNumber));
    }

    @PostMapping
    public VideoDTO create(@RequestBody Video video) {
        Video savedVideo = repo.save(video);
        return convertToDTOs(Collections.singletonList(savedVideo)).get(0);
    }

    @DeleteMapping("/{id}")
    public ApiResponse delete(@PathVariable Long id) {
        repo.deleteById(id);
        return new ApiResponse("success", "视频已删除");
    }

    @GetMapping("/categories")
    @Cacheable(value = "categories", key = "'all'")
    public ApiResponse<List<String>> getCategories() {
        List<String> categories = repo.findAll().stream()
                .map(Video::getTname)
                .filter(Objects::nonNull)
                .distinct()
                .collect(Collectors.toList());
        return new ApiResponse<>(categories, categories.size());
    }

    @GetMapping("/weeks")
    @Cacheable(value = "weeks", key = "'all'")
    public ApiResponse<List<Map<String, Object>>> getWeeks(@RequestParam(defaultValue = "0") int page,
                                                           @RequestParam(defaultValue = "10") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("number").descending());
        Page<Weekly> weeklyPage = weeklyRepo.findAll(pageable);

        List<Map<String, Object>> weeks = weeklyPage.getContent().stream()
                .map(weekly -> {
                    Map<String, Object> weekMap = new HashMap<>();
                    weekMap.put("name", weekly.getName());
                    weekMap.put("subject", weekly.getSubject());
                    weekMap.put("number", weekly.getNumber());
                    return weekMap;
                })
                .collect(Collectors.toList());

        return new ApiResponse<>(weeks, weeklyPage.getTotalElements());
    }

    private Specification<Video> buildVideoFilter(String category, Boolean watched, Boolean notInterested) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (category != null && !category.isBlank()) {
                var categorySubquery = query.subquery(Long.class);
                var videoCategory = categorySubquery.from(VideoCategory.class);
                categorySubquery.select(cb.literal(1L));
                categorySubquery.where(
                        cb.equal(videoCategory.get("videoId"), root.get("id")),
                        cb.equal(videoCategory.get("category"), category)
                );
                predicates.add(cb.exists(categorySubquery));
            }

            if (watched != null) {
                var watchedSubquery = query.subquery(Long.class);
                var userMark = watchedSubquery.from(UserMark.class);
                watchedSubquery.select(cb.literal(1L));
                watchedSubquery.where(
                        cb.equal(userMark.get("videoId"), root.get("id")),
                        cb.equal(userMark.get("watched"), watched)
                );
                predicates.add(cb.exists(watchedSubquery));
            }

            if (notInterested != null) {
                var notInterestedSubquery = query.subquery(Long.class);
                var userMark = notInterestedSubquery.from(UserMark.class);
                notInterestedSubquery.select(cb.literal(1L));
                notInterestedSubquery.where(
                        cb.equal(userMark.get("videoId"), root.get("id")),
                        cb.equal(userMark.get("notInterested"), notInterested)
                );
                predicates.add(cb.exists(notInterestedSubquery));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    private List<VideoDTO> convertToDTOs(List<Video> videos) {
        if (videos.isEmpty()) {
            return Collections.emptyList();
        }

        List<Long> videoIds = videos.stream()
                .map(Video::getId)
                .filter(Objects::nonNull)
                .collect(Collectors.toList());

        Map<Long, List<String>> categoriesByVideoId = categoryRepo.findAllByVideoIdIn(videoIds).stream()
                .collect(Collectors.groupingBy(
                        VideoCategory::getVideoId,
                        Collectors.mapping(VideoCategory::getCategory, Collectors.toList())
                ));

        Map<Long, UserMark> marksByVideoId = userMarkRepo.findAllByVideoIdIn(videoIds).stream()
                .collect(Collectors.toMap(UserMark::getVideoId, Function.identity(), (left, right) -> left));

        return videos.stream()
                .map(video -> convertToDTO(video, categoriesByVideoId, marksByVideoId))
                .collect(Collectors.toList());
    }

    private VideoDTO convertToDTO(Video video,
                                  Map<Long, List<String>> categoriesByVideoId,
                                  Map<Long, UserMark> marksByVideoId) {
        VideoDTO dto = new VideoDTO();
        dto.id = video.id;
        dto.bvid = video.bvid;
        dto.title = video.title;
        dto.author = video.author;
        dto.cover = video.cover;
        dto.playCount = video.playCount;
        dto.likeCount = video.likeCount;
        dto.reason = video.reason;
        dto.tags = video.tags;
        dto.weekNumber = video.weekNumber;
        dto.url = video.url;
        dto.ownerMid = video.ownerMid;
        dto.duration = video.duration;
        dto.tname = video.tname;
        dto.tnamev2 = video.tnamev2;
        dto.pidNameV2 = video.pidNameV2;
        dto.pubdate = video.pubdate;
        dto.categories = categoriesByVideoId.getOrDefault(video.id, Collections.emptyList());

        UserMark mark = marksByVideoId.get(video.id);
        if (mark != null) {
            UserMarkDTO markDTO = new UserMarkDTO();
            markDTO.watched = mark.watched;
            markDTO.notInterested = mark.notInterested;
            markDTO.note = mark.note;
            dto.userMark = markDTO;
        }

        return dto;
    }
}
