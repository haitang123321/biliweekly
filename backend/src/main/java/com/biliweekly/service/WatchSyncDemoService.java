package com.biliweekly.service;

import com.biliweekly.dto.ApiResponse;
import com.biliweekly.dto.WatchSyncBatchDTO;
import com.biliweekly.dto.WatchSyncRunRequest;
import com.biliweekly.entity.*;
import com.biliweekly.repository.UserMarkRepository;
import com.biliweekly.repository.VideoRepository;
import com.biliweekly.repository.WatchSyncBatchRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class WatchSyncDemoService {

    private static final Pattern BVID_PATTERN = Pattern.compile("BV[0-9A-Za-z]{10}");

    private final WatchSyncBatchRepository batchRepository;
    private final VideoRepository videoRepository;
    private final UserMarkRepository userMarkRepository;
    private final DemoModeService demoModeService;

    public WatchSyncDemoService(WatchSyncBatchRepository batchRepository,
                                VideoRepository videoRepository,
                                UserMarkRepository userMarkRepository,
                                DemoModeService demoModeService) {
        this.batchRepository = batchRepository;
        this.videoRepository = videoRepository;
        this.userMarkRepository = userMarkRepository;
        this.demoModeService = demoModeService;
    }

    public ApiResponse<WatchSyncBatchDTO> run(WatchSyncRunRequest request) {
        String mode = request.mode == null || request.mode.isBlank()
                ? demoModeService.currentWatchSyncMode()
                : request.mode.trim().toLowerCase(Locale.ROOT);

        WatchSource source = switch (mode) {
            case "history-file" -> WatchSource.BILI_HISTORY_FILE;
            case "cookie" -> WatchSource.BILI_COOKIE;
            case "browser-session" -> WatchSource.BILI_BROWSER_SESSION;
            default -> WatchSource.MANUAL;
        };

        if ((source == WatchSource.BILI_COOKIE || source == WatchSource.BILI_BROWSER_SESSION)
                && (request.rawPayload == null || request.rawPayload.isBlank())) {
            throw new RuntimeException("缺少登录态或请求头示例，无法运行该同步 demo");
        }

        Set<String> matchedBvids = extractBvids(request.rawPayload);
        int matchedCount = 0;
        int unmatchedCount = 0;

        for (String bvid : matchedBvids) {
            Optional<Video> optionalVideo = videoRepository.findByBvid(bvid);
            if (optionalVideo.isEmpty()) {
                unmatchedCount += 1;
                continue;
            }

            matchedCount += 1;
            Video video = optionalVideo.get();
            UserMark mark = userMarkRepository.findByVideoId(video.id).orElseGet(UserMark::new);
            mark.videoId = video.id;
            mark.watched = true;
            mark.watchState = WatchState.WATCHED;
            mark.watchSource = source;
            mark.watchSyncedAt = LocalDateTime.now();
            if (mark.interestState == null) {
                mark.interestState = InterestState.INTERESTED;
            }
            userMarkRepository.save(mark);
        }

        WatchSyncBatch batch = new WatchSyncBatch();
        batch.source = source;
        batch.modeName = mode;
        batch.successCount = matchedCount;
        batch.failureCount = 0;
        batch.matchedCount = matchedCount;
        batch.unmatchedCount = unmatchedCount;
        batch.sampleErrors = unmatchedCount > 0 ? "存在未匹配本地视频的 BVID，请检查导入范围。" : "";
        WatchSyncBatch saved = batchRepository.save(batch);
        return new ApiResponse<>(toDTO(saved));
    }

    public ApiResponse<List<WatchSyncBatchDTO>> listBatches(int page, int size) {
        List<WatchSyncBatchDTO> items = batchRepository.findAllByOrderByCreatedAtDesc(
                        PageRequest.of(page, size, Sort.by("createdAt").descending()))
                .stream()
                .map(this::toDTO)
                .toList();
        return new ApiResponse<>(items, batchRepository.count());
    }

    private Set<String> extractBvids(String rawPayload) {
        if (rawPayload == null || rawPayload.isBlank()) {
            return Collections.emptySet();
        }
        Set<String> results = new LinkedHashSet<>();
        Matcher matcher = BVID_PATTERN.matcher(rawPayload);
        while (matcher.find()) {
            results.add(matcher.group());
        }
        return results;
    }

    private WatchSyncBatchDTO toDTO(WatchSyncBatch batch) {
        WatchSyncBatchDTO dto = new WatchSyncBatchDTO();
        dto.id = batch.id;
        dto.source = batch.source.name();
        dto.modeName = batch.modeName;
        dto.successCount = batch.successCount;
        dto.failureCount = batch.failureCount;
        dto.matchedCount = batch.matchedCount;
        dto.unmatchedCount = batch.unmatchedCount;
        dto.sampleErrors = batch.sampleErrors;
        dto.createdAt = batch.createdAt;
        return dto;
    }
}
