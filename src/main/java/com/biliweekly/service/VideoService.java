package com.biliweekly.service;

import com.biliweekly.dto.ApiResponse;
import com.biliweekly.dto.VideoDTO;
import com.biliweekly.dto.WeekOptionDTO;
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
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class VideoService {

    private static final Sort VIDEO_SORT = Sort.by(
            Sort.Order.desc("pubdate").nullsLast(),
            Sort.Order.desc("id")
    );

    private final VideoRepository videoRepository;
    private final UserMarkRepository userMarkRepository;
    private final VideoCategoryRepository videoCategoryRepository;
    private final WeeklyRepository weeklyRepository;

    public VideoService(VideoRepository videoRepository,
                        UserMarkRepository userMarkRepository,
                        VideoCategoryRepository videoCategoryRepository,
                        WeeklyRepository weeklyRepository) {
        this.videoRepository = videoRepository;
        this.userMarkRepository = userMarkRepository;
        this.videoCategoryRepository = videoCategoryRepository;
        this.weeklyRepository = weeklyRepository;
    }

    @Cacheable(value = "videos", key = "#category + '-' + #weekId + '-' + #watched + '-' + #notInterested + '-' + #page + '-' + #size")
    public ApiResponse<List<VideoDTO>> listVideos(String category,
                                                  Integer weekId,
                                                  Boolean watched,
                                                  Boolean notInterested,
                                                  int page,
                                                  int size) {
        Pageable pageable = PageRequest.of(page, size, VIDEO_SORT);
        Page<Video> videoPage = videoRepository.findAll(buildVideoFilter(category, weekId, watched, notInterested), pageable);
        return new ApiResponse<>(toVideoDTOs(videoPage.getContent()), videoPage.getTotalElements());
    }

    public ApiResponse<VideoDTO> getVideoDetail(Long id) {
        Video video = videoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("视频不存在"));
        return new ApiResponse<>(toVideoDTO(video, Collections.emptyMap(), Collections.emptyMap()));
    }

    @CacheEvict(value = {"videos", "videosByWeek"}, allEntries = true)
    public ApiResponse<Void> updateVideoMark(Long videoId, Map<String, Object> markData) {
        UserMark userMark = userMarkRepository.findByVideoId(videoId).orElse(new UserMark());
        userMark.videoId = videoId;

        if (markData.containsKey("watched")) {
            userMark.watched = (Boolean) markData.get("watched");
        }

        if (markData.containsKey("notInterested")) {
            userMark.notInterested = (Boolean) markData.get("notInterested");
        }

        if (markData.containsKey("note")) {
            userMark.note = (String) markData.get("note");
        }

        userMarkRepository.save(userMark);
        return new ApiResponse<>("success", "视频标记已更新");
    }

    @Cacheable(value = "videosByWeek", key = "#weekId")
    public ApiResponse<List<VideoDTO>> getVideosByWeek(Integer weekId) {
        List<Video> videos = videoRepository.findAll(buildVideoFilter(null, weekId, null, null), VIDEO_SORT);
        return new ApiResponse<>(toVideoDTOs(videos), videos.size());
    }

    @CacheEvict(value = {"videos", "videosByWeek", "categories", "weeks"}, allEntries = true)
    public ApiResponse<VideoDTO> createVideo(Video video) {
        Video savedVideo = videoRepository.save(video);
        return new ApiResponse<>(toVideoDTO(savedVideo, Collections.emptyMap(), Collections.emptyMap()));
    }

    @CacheEvict(value = {"videos", "videosByWeek", "categories", "weeks"}, allEntries = true)
    public ApiResponse<Void> deleteVideo(Long id) {
        videoRepository.deleteById(id);
        return new ApiResponse<>("success", "视频已删除");
    }

    @Cacheable(value = "categories", key = "'all'")
    public ApiResponse<List<String>> getCategories() {
        Set<String> rawCategories = new LinkedHashSet<>();
        rawCategories.addAll(videoCategoryRepository.findAll().stream()
                .map(VideoCategory::getCategory)
                .filter(Objects::nonNull)
                .map(String::trim)
                .filter(value -> !value.isEmpty())
                .toList());
        rawCategories.addAll(videoRepository.findAll().stream()
                .map(Video::getTname)
                .filter(Objects::nonNull)
                .map(String::trim)
                .filter(value -> !value.isEmpty())
                .toList());

        List<String> categoryList = CategoryTaxonomy.listDisplayCategories(rawCategories);
        return new ApiResponse<>(categoryList, categoryList.size());
    }

    @Cacheable(value = "weeks", key = "#page + '-' + #size")
    public ApiResponse<List<WeekOptionDTO>> getWeeks(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("number").descending());
        Page<Weekly> weeklyPage = weeklyRepository.findAll(pageable);
        List<WeekOptionDTO> weeks = weeklyPage.getContent().stream()
                .map(this::toWeekOptionDTO)
                .toList();
        return new ApiResponse<>(weeks, weeklyPage.getTotalElements());
    }

    private WeekOptionDTO toWeekOptionDTO(Weekly weekly) {
        WeekOptionDTO dto = new WeekOptionDTO();
        dto.number = weekly.getNumber();
        dto.name = weekly.getName();
        dto.subject = weekly.getSubject();
        return dto;
    }

    private Specification<Video> buildVideoFilter(String category,
                                                  Integer weekId,
                                                  Boolean watched,
                                                  Boolean notInterested) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (weekId != null) {
                predicates.add(cb.equal(root.get("weekNumber"), weekId));
            }

            if (category != null && !category.isBlank()) {
                List<String> categoryMatches = CategoryTaxonomy.resolveRawCategories(category);
                Predicate directCategoryMatch = root.get("tname").in(categoryMatches);

                var categorySubquery = query.subquery(Long.class);
                var videoCategory = categorySubquery.from(VideoCategory.class);
                categorySubquery.select(cb.literal(1L));
                categorySubquery.where(
                        cb.equal(videoCategory.get("videoId"), root.get("id")),
                        videoCategory.get("category").in(categoryMatches)
                );

                predicates.add(cb.or(directCategoryMatch, cb.exists(categorySubquery)));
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

    private List<VideoDTO> toVideoDTOs(List<Video> videos) {
        if (videos.isEmpty()) {
            return Collections.emptyList();
        }

        List<Long> videoIds = videos.stream()
                .map(Video::getId)
                .filter(Objects::nonNull)
                .toList();

        Map<Long, List<String>> categoriesByVideoId = videoCategoryRepository.findAllByVideoIdIn(videoIds).stream()
                .collect(Collectors.groupingBy(
                        VideoCategory::getVideoId,
                        Collectors.mapping(VideoCategory::getCategory, Collectors.toList())
                ));

        Map<Long, UserMark> marksByVideoId = userMarkRepository.findAllByVideoIdIn(videoIds).stream()
                .collect(Collectors.toMap(UserMark::getVideoId, Function.identity(), (left, right) -> left));

        return videos.stream()
                .map(video -> toVideoDTO(video, categoriesByVideoId, marksByVideoId))
                .toList();
    }

    private VideoDTO toVideoDTO(Video video,
                                Map<Long, List<String>> categoriesByVideoId,
                                Map<Long, UserMark> marksByVideoId) {
        List<String> categories = new ArrayList<>(categoriesByVideoId.getOrDefault(video.id, Collections.emptyList()));
        if (categories.isEmpty() && video.getTname() != null && !video.getTname().isBlank()) {
            categories.add(video.getTname().trim());
        }

        UserMark mark = marksByVideoId.isEmpty()
                ? userMarkRepository.findByVideoId(video.id).orElse(null)
                : marksByVideoId.get(video.id);

        VideoDTO dto = new VideoDTO();
        dto.id = video.id;
        dto.bvid = video.bvid;
        dto.title = video.title;
        dto.thumbnail = video.cover;
        dto.views = video.playCount;
        dto.likes = video.likeCount;
        dto.upMaster = video.author;
        dto.category = CategoryTaxonomy.toDisplayCategory(categories.isEmpty() ? video.getTname() : categories.get(0));
        dto.weekId = video.weekNumber;
        dto.tags = video.tags == null ? Collections.emptyList() : video.tags;
        dto.comments = Collections.emptyList();
        dto.remdReason = video.reason;
        dto.url = video.url;
        dto.duration = video.duration;
        dto.categories = categories;
        dto.watched = mark != null && Boolean.TRUE.equals(mark.getWatched());
        dto.notInterested = mark != null && Boolean.TRUE.equals(mark.getNotInterested());
        dto.note = mark == null ? null : mark.getNote();
        dto.publishedAt = video.pubdate;
        return dto;
    }
}
