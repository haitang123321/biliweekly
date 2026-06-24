package com.biliweekly.service;

import com.biliweekly.dto.ApiResponse;
import com.biliweekly.dto.CategorySnapshotMaintenanceDTO;
import com.biliweekly.entity.Video;
import com.biliweekly.repository.VideoCategorySnapshotRepository;
import com.biliweekly.repository.VideoRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

@Service
public class CategorySnapshotMaintenanceService implements ApplicationRunner {
    private static final Logger log = LoggerFactory.getLogger(CategorySnapshotMaintenanceService.class);
    private static final int DEFAULT_BATCH_SIZE = 200;

    private final VideoRepository videoRepository;
    private final VideoCategorySnapshotRepository snapshotRepository;
    private final CategoryService categoryService;

    public CategorySnapshotMaintenanceService(VideoRepository videoRepository,
                                              VideoCategorySnapshotRepository snapshotRepository,
                                              CategoryService categoryService) {
        this.videoRepository = videoRepository;
        this.snapshotRepository = snapshotRepository;
        this.categoryService = categoryService;
    }

    @Override
    public void run(ApplicationArguments args) {
        try {
            CategorySnapshotMaintenanceDTO result = ensureSnapshotsReady("startup");
            if (result.missingCount > 0 || result.processedCount > 0) {
                log.info("Category snapshot startup check finished: totalVideos={}, snapshots={}, missing={}, created={}",
                        result.totalVideos, result.snapshotCount, result.missingCount, result.createdCount);
            }
        } catch (RuntimeException error) {
            log.error("Category snapshot startup backfill failed", error);
        }
    }

    public synchronized CategorySnapshotMaintenanceDTO ensureSnapshotsReady(String trigger) {
        long missingCount = videoRepository.countVideosMissingCategorySnapshots();
        long totalVideos = videoRepository.count();
        long snapshotCount = snapshotRepository.count();

        log.info("Category snapshot coverage check [{}]: totalVideos={}, snapshots={}, missing={}",
                trigger, totalVideos, snapshotCount, missingCount);

        if (totalVideos == 0 || missingCount == 0) {
            return buildResult(totalVideos, snapshotCount, missingCount, 0, 0, true, trigger);
        }

        return backfillMissingSnapshots(trigger, DEFAULT_BATCH_SIZE);
    }

    @CacheEvict(value = {"videos", "videosByWeek", "categories", "analyticsCategories"}, allEntries = true)
    public synchronized CategorySnapshotMaintenanceDTO backfillMissingSnapshots(String trigger, int batchSize) {
        long startedAt = System.currentTimeMillis();
        int processed = 0;
        int created = 0;
        int safeBatchSize = Math.max(1, batchSize);

        categoryService.ensureDefaults();

        while (true) {
            Page<Video> page = videoRepository.findVideosMissingCategorySnapshots(
                    PageRequest.of(0, safeBatchSize, Sort.by(Sort.Order.asc("id")))
            );
            if (page.isEmpty()) {
                break;
            }

            for (Video video : page.getContent()) {
                processed += 1;
                if (snapshotRepository.findByVideoId(video.id).isEmpty()) {
                    categoryService.refreshSnapshot(video);
                    created += 1;
                }
            }
        }

        long totalVideos = videoRepository.count();
        long snapshotCount = snapshotRepository.count();
        long missingCount = videoRepository.countVideosMissingCategorySnapshots();
        long elapsedMs = System.currentTimeMillis() - startedAt;

        log.info("Category snapshot backfill [{}] finished: processed={}, created={}, totalVideos={}, snapshots={}, missing={}, elapsedMs={}",
                trigger, processed, created, totalVideos, snapshotCount, missingCount, elapsedMs);

        if (totalVideos > 0 && missingCount > 0) {
            throw new RuntimeException("分类快照补齐未完成，仍有 " + missingCount + " 条视频缺少快照");
        }

        return buildResult(totalVideos, snapshotCount, missingCount, processed, created, true, trigger);
    }

    public ApiResponse<CategorySnapshotMaintenanceDTO> triggerBackfill() {
        return new ApiResponse<>(backfillMissingSnapshots("manual-api", DEFAULT_BATCH_SIZE));
    }

    private CategorySnapshotMaintenanceDTO buildResult(long totalVideos,
                                                       long snapshotCount,
                                                       long missingCount,
                                                       int processedCount,
                                                       int createdCount,
                                                       boolean completed,
                                                       String trigger) {
        CategorySnapshotMaintenanceDTO dto = new CategorySnapshotMaintenanceDTO();
        dto.totalVideos = totalVideos;
        dto.snapshotCount = snapshotCount;
        dto.missingCount = missingCount;
        dto.processedCount = processedCount;
        dto.createdCount = createdCount;
        dto.completed = completed;
        dto.trigger = trigger;
        return dto;
    }
}
