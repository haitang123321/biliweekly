package com.biliweekly.service;

import com.biliweekly.dto.ApiResponse;
import com.biliweekly.dto.VideoDTO;
import com.biliweekly.dto.WeekOptionDTO;
import com.biliweekly.dto.WeeklyImportRequest;
import com.biliweekly.dto.WeeklyImportResponse;
import com.biliweekly.entity.InterestState;
import com.biliweekly.entity.UserMark;
import com.biliweekly.entity.Video;
import com.biliweekly.entity.VideoCategory;
import com.biliweekly.entity.VideoCategorySnapshot;
import com.biliweekly.entity.WatchSource;
import com.biliweekly.entity.WatchState;
import com.biliweekly.entity.Weekly;
import com.biliweekly.repository.UserMarkRepository;
import com.biliweekly.repository.VideoCategoryRepository;
import com.biliweekly.repository.VideoCategorySnapshotRepository;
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
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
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
    private final VideoCategorySnapshotRepository snapshotRepository;
    private final WeeklyRepository weeklyRepository;
    private final ObjectMapper objectMapper;
    private final CategoryService categoryService;
    private final DemoModeService demoModeService;

    public VideoService(VideoRepository videoRepository,
                        UserMarkRepository userMarkRepository,
                        VideoCategoryRepository videoCategoryRepository,
                        VideoCategorySnapshotRepository snapshotRepository,
                        WeeklyRepository weeklyRepository,
                        ObjectMapper objectMapper,
                        CategoryService categoryService,
                        DemoModeService demoModeService) {
        this.videoRepository = videoRepository;
        this.userMarkRepository = userMarkRepository;
        this.videoCategoryRepository = videoCategoryRepository;
        this.snapshotRepository = snapshotRepository;
        this.weeklyRepository = weeklyRepository;
        this.objectMapper = objectMapper;
        this.categoryService = categoryService;
        this.demoModeService = demoModeService;
    }

    @Cacheable(value = "videos", key = "#categoryGroup + '-' + #weekId + '-' + #watched + '-' + #notInterested + '-' + #page + '-' + #size + '-' + #q + '-' + #interestState + '-' + #searchMode + '-' + @demoModeService.currentInterestMode()")
    public ApiResponse<List<VideoDTO>> listVideos(String categoryGroup,
                                                  Integer weekId,
                                                  Boolean watched,
                                                  Boolean notInterested,
                                                  String q,
                                                  String interestState,
                                                  String searchMode,
                                                  int page,
                                                  int size) {
        List<Video> baseVideos = videoRepository.findAll(buildVideoFilter(categoryGroup, weekId, q), VIDEO_SORT);
        List<VideoDTO> filtered = applyStateFilters(toVideoDTOs(baseVideos), watched, notInterested, interestState);
        int fromIndex = Math.min(page * size, filtered.size());
        int toIndex = Math.min(fromIndex + size, filtered.size());
        return new ApiResponse<>(filtered.subList(fromIndex, toIndex), filtered.size());
    }

    public ApiResponse<VideoDTO> getVideoDetail(Long id) {
        Video video = videoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("视频不存在"));
        return new ApiResponse<>(toVideoDTO(video, Collections.emptyMap(), Collections.emptyMap(), Collections.emptyMap()));
    }

    @CacheEvict(value = {"videos", "videosByWeek", "analyticsOverview", "analyticsCategories", "analyticsWeeks", "analyticsAuthors", "notificationsUnread", "notificationsList"}, allEntries = true)
    public ApiResponse<Void> updateVideoMark(Long videoId, Map<String, Object> markData) {
        UserMark userMark = userMarkRepository.findByVideoId(videoId).orElse(new UserMark());
        userMark.videoId = videoId;

        if (markData.containsKey("watched")) {
            userMark.watched = (Boolean) markData.get("watched");
            userMark.watchState = Boolean.TRUE.equals(userMark.watched) ? WatchState.WATCHED : WatchState.UNWATCHED;
            userMark.watchSource = WatchSource.MANUAL;
        }

        if (markData.containsKey("notInterested")) {
            userMark.notInterested = (Boolean) markData.get("notInterested");
            if (Boolean.TRUE.equals(userMark.notInterested)) {
                userMark.interestState = InterestState.NOT_INTERESTED;
            } else if (userMark.interestState == InterestState.NOT_INTERESTED) {
                userMark.interestState = InterestState.UNKNOWN;
            }
        }

        if (markData.containsKey("interestState")) {
            userMark.interestState = parseInterestState((String) markData.get("interestState"));
            userMark.notInterested = userMark.interestState == InterestState.NOT_INTERESTED;
        }

        if (markData.containsKey("note")) {
            userMark.note = (String) markData.get("note");
        }

        if (userMark.watchState == null) {
            userMark.watchState = Boolean.TRUE.equals(userMark.watched) ? WatchState.WATCHED : WatchState.UNKNOWN;
        }
        if (userMark.interestState == null) {
            userMark.interestState = Boolean.TRUE.equals(userMark.notInterested) ? InterestState.NOT_INTERESTED : InterestState.UNKNOWN;
        }

        userMarkRepository.save(userMark);
        return new ApiResponse<>("success", "视频标记已更新");
    }

    @Cacheable(value = "videosByWeek", key = "#weekId")
    public ApiResponse<List<VideoDTO>> getVideosByWeek(Integer weekId) {
        List<Video> videos = videoRepository.findAll(buildVideoFilter(null, weekId, null), VIDEO_SORT);
        return new ApiResponse<>(toVideoDTOs(videos), videos.size());
    }

    @CacheEvict(value = {"videos", "videosByWeek", "categories", "weeks", "categoryGroups", "categoryMappings", "analyticsOverview", "analyticsCategories", "analyticsWeeks", "analyticsAuthors"}, allEntries = true)
    public ApiResponse<VideoDTO> createVideo(Video video) {
        Video savedVideo = videoRepository.save(video);
        categoryService.refreshSnapshot(savedVideo);
        return new ApiResponse<>(toVideoDTO(savedVideo, Collections.emptyMap(), Collections.emptyMap(), Collections.emptyMap()));
    }

    @Transactional
    @CacheEvict(value = {"videos", "videosByWeek", "categories", "weeks", "categoryGroups", "categoryMappings", "analyticsOverview", "analyticsCategories", "analyticsWeeks", "analyticsAuthors"}, allEntries = true)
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
            categoryService.refreshSnapshot(savedVideo);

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

    @CacheEvict(value = {"videos", "videosByWeek", "categories", "weeks", "analyticsOverview", "analyticsCategories", "analyticsWeeks", "analyticsAuthors"}, allEntries = true)
    public ApiResponse<Void> deleteVideo(Long id) {
        videoRepository.deleteById(id);
        return new ApiResponse<>("success", "视频已删除");
    }

    @Cacheable(value = "categories", key = "'grouped'")
    public ApiResponse<List<String>> getCategories() {
        List<String> categoryList = categoryService.getCategoryGroups();
        return new ApiResponse<>(categoryList, categoryList.size());
    }

    public ApiResponse<List<String>> getRawCategories() {
        List<String> categoryList = videoCategoryRepository.findAll().stream()
                .map(VideoCategory::getCategory)
                .filter(Objects::nonNull)
                .map(String::trim)
                .filter(value -> !value.isEmpty())
                .distinct()
                .sorted()
                .toList();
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

    private Specification<Video> buildVideoFilter(String categoryGroup,
                                                  Integer weekId,
                                                  String q) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (weekId != null) {
                predicates.add(cb.equal(root.get("weekNumber"), weekId));
            }

            if (categoryGroup != null && !categoryGroup.isBlank()) {
                var snapshotSubquery = query.subquery(Long.class);
                var snapshot = snapshotSubquery.from(VideoCategorySnapshot.class);
                snapshotSubquery.select(cb.literal(1L));
                snapshotSubquery.where(
                        cb.equal(snapshot.get("videoId"), root.get("id")),
                        cb.equal(snapshot.get("primaryGroup"), categoryGroup)
                );
                predicates.add(cb.exists(snapshotSubquery));
            }

            if (q != null && !q.isBlank()) {
                String pattern = "%" + q.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("bvid")), pattern),
                        cb.like(cb.lower(root.get("title")), pattern),
                        cb.like(cb.lower(root.get("author")), pattern),
                        cb.like(cb.lower(root.get("reason")), pattern)
                ));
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

        Map<Long, VideoCategorySnapshot> snapshotsByVideoId = snapshotRepository.findAllByVideoIdIn(videoIds).stream()
                .collect(Collectors.toMap(snapshot -> snapshot.videoId, Function.identity(), (left, right) -> left));

        return videos.stream()
                .map(video -> toVideoDTO(video, categoriesByVideoId, marksByVideoId, snapshotsByVideoId))
                .sorted(Comparator.comparing((VideoDTO dto) -> dto.interestScore == null ? 0D : dto.interestScore).reversed()
                        .thenComparing((VideoDTO dto) -> dto.publishedAt == null ? 0L : dto.publishedAt).reversed())
                .toList();
    }

    private VideoDTO toVideoDTO(Video video,
                                Map<Long, List<String>> categoriesByVideoId,
                                Map<Long, UserMark> marksByVideoId,
                                Map<Long, VideoCategorySnapshot> snapshotsByVideoId) {
        List<String> categories = new ArrayList<>(categoriesByVideoId.getOrDefault(video.id, Collections.emptyList()));
        if (categories.isEmpty()) {
            categories.add(resolvePrimaryCategory(video.getPidNameV2()));
        }

        UserMark mark = marksByVideoId.isEmpty()
                ? userMarkRepository.findByVideoId(video.id).orElse(null)
                : marksByVideoId.get(video.id);
        VideoCategorySnapshot snapshot = snapshotsByVideoId.get(video.id);

        VideoDTO dto = new VideoDTO();
        dto.id = video.id;
        dto.bvid = video.bvid;
        dto.title = video.title;
        dto.thumbnail = video.cover;
        dto.views = video.playCount;
        dto.likes = video.likeCount;
        dto.upMaster = video.author;
        dto.category = categories.get(0);
        dto.weekId = video.weekNumber;
        dto.tags = video.tags == null ? Collections.emptyList() : video.tags;
        dto.comments = Collections.emptyList();
        dto.remdReason = video.reason;
        dto.url = video.url;
        dto.duration = video.duration;
        dto.categories = categories;
        dto.primaryGroup = snapshot == null ? categoryService.resolvePrimaryGroup(video) : snapshot.primaryGroup;
        dto.secondaryCategory = snapshot == null ? categoryService.resolveSecondaryLabel(video) : snapshot.secondaryLabel;
        dto.category = dto.primaryGroup;
        dto.watched = resolveWatchState(mark) == WatchState.WATCHED;
        dto.notInterested = resolveInterestState(mark) == InterestState.NOT_INTERESTED;
        dto.note = mark == null ? null : mark.getNote();
        dto.publishedAt = video.pubdate;
        dto.watchState = resolveWatchState(mark).name();
        dto.interestState = resolveInterestState(mark).name();
        dto.watchSource = mark != null && mark.getWatchSource() != null ? mark.getWatchSource().name() : null;
        dto.favorite = resolveInterestState(mark) == InterestState.FAVORITED;
        dto.interestScore = calculateInterestScore(video, mark, dto.primaryGroup);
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
                video.categories = List.of(resolvePrimaryCategory(video.pidNameV2));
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

    private String resolvePrimaryCategory(String pidNameV2) {
        if (pidNameV2 == null || pidNameV2.isBlank()) {
            return "其他";
        }

        return pidNameV2.trim();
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

    private List<VideoDTO> applyStateFilters(List<VideoDTO> items,
                                             Boolean watched,
                                             Boolean notInterested,
                                             String interestState) {
        return items.stream()
                .filter(dto -> watched == null || (watched ? "WATCHED".equals(dto.watchState) : !"WATCHED".equals(dto.watchState)))
                .filter(dto -> notInterested == null || (notInterested ? "NOT_INTERESTED".equals(dto.interestState) : !"NOT_INTERESTED".equals(dto.interestState)))
                .filter(dto -> {
                    if (interestState == null || interestState.isBlank()) {
                        return true;
                    }
                    String normalized = interestState.trim().toUpperCase();
                    return switch (normalized) {
                        case "INTERESTED" -> "INTERESTED".equals(dto.interestState)
                                || "FAVORITED".equals(dto.interestState)
                                || (dto.interestScore != null && dto.interestScore >= 60);
                        case "NOT_INTERESTED" -> "NOT_INTERESTED".equals(dto.interestState);
                        case "FAVORITED" -> "FAVORITED".equals(dto.interestState);
                        default -> Objects.equals(dto.interestState, normalized);
                    };
                })
                .toList();
    }

    private WatchState resolveWatchState(UserMark mark) {
        if (mark == null) {
            return WatchState.UNKNOWN;
        }
        if (mark.getWatchState() != null) {
            return mark.getWatchState();
        }
        return Boolean.TRUE.equals(mark.getWatched()) ? WatchState.WATCHED : WatchState.UNKNOWN;
    }

    private InterestState resolveInterestState(UserMark mark) {
        if (mark == null) {
            return InterestState.UNKNOWN;
        }
        if (mark.getInterestState() != null) {
            return mark.getInterestState();
        }
        return Boolean.TRUE.equals(mark.getNotInterested()) ? InterestState.NOT_INTERESTED : InterestState.UNKNOWN;
    }

    private InterestState parseInterestState(String raw) {
        if (raw == null || raw.isBlank()) {
            return InterestState.UNKNOWN;
        }
        try {
            return InterestState.valueOf(raw.trim().toUpperCase());
        } catch (IllegalArgumentException error) {
            return InterestState.UNKNOWN;
        }
    }

    private double calculateInterestScore(Video video, UserMark mark, String primaryGroup) {
        double score = 40;
        InterestState state = resolveInterestState(mark);
        WatchState watchState = resolveWatchState(mark);
        String mode = demoModeService.currentInterestMode();

        if (watchState == WatchState.WATCHED) {
            score += 20;
        }
        if (state == InterestState.FAVORITED) {
            score += 35;
        } else if (state == InterestState.INTERESTED) {
            score += 18;
        } else if (state == InterestState.NOT_INTERESTED) {
            score -= 50;
        }

        if (video.author != null && !video.author.isBlank()) {
            long authorBoost = userMarkRepository.findAll().stream()
                    .filter(item -> item.videoId != null && item.interestState == InterestState.FAVORITED)
                    .count();
            score += Math.min(authorBoost, 10);
        }

        if (primaryGroup != null && !primaryGroup.isBlank()) {
            score += switch (primaryGroup) {
                case "知识", "科技", "影视" -> 6;
                case "动画", "游戏", "音乐" -> 4;
                default -> 2;
            };
        }

        if ("manual".equals(mode)) {
            return clampScore(state == InterestState.UNKNOWN ? 50 : score);
        }
        if ("auto".equals(mode)) {
            score += video.duration != null && video.duration > 1800 ? 8 : -2;
        } else {
            score += video.duration != null && video.duration >= 300 && video.duration <= 3600 ? 5 : 0;
        }

        return clampScore(score);
    }

    private double clampScore(double value) {
        return Math.max(0, Math.min(100, value));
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
