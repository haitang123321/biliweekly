package com.biliweekly.service;

import com.biliweekly.dto.ApiResponse;
import com.biliweekly.dto.VideoDTO;
import com.biliweekly.dto.WeekOptionDTO;
import com.biliweekly.dto.WeeklyImportRequest;
import com.biliweekly.dto.WeeklyImportResponse;
import com.biliweekly.entity.UserMark;
import com.biliweekly.entity.Video;
import com.biliweekly.entity.VideoCategory;
import com.biliweekly.entity.Weekly;
import com.biliweekly.repository.UserMarkRepository;
import com.biliweekly.repository.VideoCategoryRepository;
import com.biliweekly.repository.VideoRepository;
import com.biliweekly.repository.WeeklyRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.criteria.Predicate;
import jakarta.transaction.Transactional;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Date;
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
    private final ObjectMapper objectMapper;

    public VideoService(VideoRepository videoRepository,
                        UserMarkRepository userMarkRepository,
                        VideoCategoryRepository videoCategoryRepository,
                        WeeklyRepository weeklyRepository,
                        ObjectMapper objectMapper) {
        this.videoRepository = videoRepository;
        this.userMarkRepository = userMarkRepository;
        this.videoCategoryRepository = videoCategoryRepository;
        this.weeklyRepository = weeklyRepository;
        this.objectMapper = objectMapper;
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

    @Transactional
    @CacheEvict(value = {"videos", "videosByWeek", "categories", "weeks"}, allEntries = true)
    public ApiResponse<WeeklyImportResponse> importWeekly(WeeklyImportRequest request) {
        if (request == null || request.rawText == null || request.rawText.isBlank()) {
            throw new RuntimeException("缺少 rawText");
        }

        ParsedImport parsed = parseImportRequest(request.rawText);

        Weekly weekly = weeklyRepository.findByNumber(parsed.weekNumber)
                .orElseGet(Weekly::new);
        weekly.number = parsed.weekNumber;
        weekly.subject = parsed.weekSubject;
        weekly.name = parsed.weekName;
        weekly.label = parsed.weekLabel;
        weekly.publishDate = parsed.publishDate;
        weeklyRepository.save(weekly);

        int imported = 0;
        int updated = 0;

        for (ParsedVideo parsedVideo : parsed.videos) {
            Video video = videoRepository.findByBvid(parsedVideo.bvid)
                    .orElseGet(Video::new);
            boolean exists = video.id != null;

            video.bvid = parsedVideo.bvid;
            video.title = parsedVideo.title;
            video.cover = parsedVideo.cover;
            video.author = parsedVideo.author;
            video.ownerMid = parsedVideo.authorMid;
            video.playCount = parsedVideo.playCount;
            video.likeCount = parsedVideo.likeCount;
            video.reason = parsedVideo.reason;
            video.weekNumber = parsed.weekNumber;
            video.url = parsedVideo.url;
            video.duration = parsedVideo.duration;
            video.tname = parsedVideo.tname;
            video.tnamev2 = parsedVideo.tnameV2;
            video.pidNameV2 = parsedVideo.pidNameV2;
            video.pubdate = parsedVideo.pubdate;

            Video savedVideo = videoRepository.save(video);
            replaceVideoCategories(savedVideo.id, parsedVideo.categories);

            if (exists) {
                updated += 1;
            } else {
                imported += 1;
            }
        }

        WeeklyImportResponse response = new WeeklyImportResponse();
        response.total = parsed.videos.size();
        response.imported = imported;
        response.updated = updated;
        response.week = toWeekOptionDTO(weekly);
        return new ApiResponse<>(response);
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

    private ParsedImport parseImportRequest(String rawText) {
        try {
            JsonNode root = objectMapper.readTree(rawText);

            if (root.path("code").asInt(-1) != 0) {
                throw new RuntimeException("接口返回 code 不是 0");
            }

            JsonNode data = root.path("data");
            JsonNode config = data.path("config");
            JsonNode list = data.path("list");

            if (config.isMissingNode() || !list.isArray()) {
                throw new RuntimeException("接口结构不符合预期，缺少 data.config 或 data.list");
            }

            ParsedImport parsed = new ParsedImport();
            parsed.weekNumber = config.path("number").asInt();
            parsed.weekSubject = config.path("subject").asText("");
            parsed.weekName = config.path("name").asText("");
            parsed.weekLabel = config.path("label").asText("");
            long stime = config.path("stime").asLong(0L);
            parsed.publishDate = stime > 0 ? new Date(stime * 1000) : null;
            parsed.videos = new ArrayList<>();

            for (JsonNode item : list) {
                String bvid = item.path("bvid").asText("").trim();
                if (bvid.isEmpty()) {
                    throw new RuntimeException("存在缺少 bvid 的视频条目");
                }

                ParsedVideo video = new ParsedVideo();
                video.bvid = bvid;
                video.title = item.path("title").asText("");
                video.cover = firstNonBlank(
                        item.path("pic").asText(""),
                        item.path("cover43").asText(""),
                        item.path("first_frame").asText("")
                );
                video.author = item.path("owner").path("name").asText("");
                video.authorMid = item.path("owner").path("mid").asLong(0L);
                video.playCount = firstPositiveLong(
                        item.path("stat").path("view").asLong(0L),
                        item.path("stat").path("vv").asLong(0L)
                );
                video.likeCount = item.path("stat").path("like").asLong(0L);
                video.duration = item.path("duration").asInt(0);
                video.tname = item.path("tname").asText("");
                video.tnameV2 = item.path("tnamev2").asText("");
                video.pidNameV2 = item.path("pid_name_v2").asText("");
                video.reason = item.path("rcmd_reason").asText("");
                video.pubdate = firstPositiveLong(
                        item.path("pubdate").asLong(0L),
                        item.path("ctime").asLong(0L)
                );
                video.url = firstNonBlank(
                        item.path("short_link_v2").asText(""),
                        "https://www.bilibili.com/video/" + bvid
                );
                video.categories = dedupeCategories(video.pidNameV2, video.tname, video.tnameV2);
                parsed.videos.add(video);
            }

            return parsed;
        } catch (IOException error) {
            throw new RuntimeException("JSON 解析失败，请粘贴完整接口内容", error);
        }
    }

    private void replaceVideoCategories(Long videoId, List<String> categories) {
        videoCategoryRepository.deleteAllByVideoId(videoId);

        for (String category : categories) {
            VideoCategory videoCategory = new VideoCategory();
            videoCategory.videoId = videoId;
            videoCategory.category = category;
            videoCategoryRepository.save(videoCategory);
        }
    }

    private List<String> dedupeCategories(String... categories) {
        LinkedHashSet<String> deduped = new LinkedHashSet<>();

        for (String category : categories) {
            if (category != null) {
                String trimmed = category.trim();
                if (!trimmed.isEmpty()) {
                    deduped.add(trimmed);
                }
            }
        }

        return new ArrayList<>(deduped);
    }

    private String firstNonBlank(String... values) {
        for (String value : values) {
            if (value != null && !value.isBlank()) {
                return value.trim();
            }
        }

        return "";
    }

    private long firstPositiveLong(long... values) {
        for (long value : values) {
            if (value > 0) {
                return value;
            }
        }

        return 0L;
    }

    private static class ParsedImport {
        Integer weekNumber;
        String weekSubject;
        String weekName;
        String weekLabel;
        Date publishDate;
        List<ParsedVideo> videos;
    }

    private static class ParsedVideo {
        String bvid;
        String title;
        String cover;
        String author;
        Long authorMid;
        Long playCount;
        Long likeCount;
        Integer duration;
        String tname;
        String tnameV2;
        String pidNameV2;
        String reason;
        Long pubdate;
        String url;
        List<String> categories;
    }
}
