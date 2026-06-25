package com.biliweekly.service;

import com.biliweekly.dto.ApiResponse;
import com.biliweekly.dto.VideoDTO;
import com.biliweekly.entity.InterestState;
import com.biliweekly.dto.WeeklyImportRequest;
import com.biliweekly.entity.WatchState;
import com.biliweekly.entity.UserMark;
import com.biliweekly.entity.Video;
import com.biliweekly.entity.VideoCategory;
import com.biliweekly.entity.VideoCategorySnapshot;
import com.biliweekly.entity.Weekly;
import com.biliweekly.repository.UserMarkRepository;
import com.biliweekly.repository.VideoCategoryRepository;
import com.biliweekly.repository.VideoCategorySnapshotRepository;
import com.biliweekly.repository.VideoRepository;
import com.biliweekly.repository.WeeklyRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.jpa.domain.Specification;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class VideoServiceTest {

    @Mock
    private VideoRepository videoRepository;

    @Mock
    private UserMarkRepository userMarkRepository;

    @Mock
    private VideoCategoryRepository videoCategoryRepository;

    @Mock
    private WeeklyRepository weeklyRepository;

    @Mock
    private VideoCategorySnapshotRepository snapshotRepository;

    @Mock
    private CategoryService categoryService;

    @Mock
    private CategorySnapshotMaintenanceService categorySnapshotMaintenanceService;

    @Mock
    private DemoModeService demoModeService;

    @Spy
    private ObjectMapper objectMapper = new ObjectMapper();

    @InjectMocks
    private VideoService videoService;

    @Test
    void listVideosMapsEntitiesIntoFrontendContract() {
        Video video = new Video();
        video.id = 1L;
        video.title = "Demo";
        video.cover = "cover.jpg";
        video.playCount = 120L;
        video.likeCount = 30L;
        video.author = "UP";
        video.weekNumber = 9;
        video.reason = "推荐";

        VideoCategory category = new VideoCategory();
        category.videoId = 1L;
        category.category = "科学科普";

        UserMark mark = new UserMark();
        mark.videoId = 1L;
        mark.watched = true;
        mark.notInterested = false;
        mark.note = "done";
        mark.clickCount = 2;

        VideoCategorySnapshot snapshot = new VideoCategorySnapshot();
        snapshot.videoId = 1L;
        snapshot.primaryGroup = "知识";
        snapshot.secondaryLabel = "科学科普";

        when(videoRepository.findAll(any(Specification.class), eq(PageRequest.of(0, 10, org.springframework.data.domain.Sort.by(
                org.springframework.data.domain.Sort.Order.desc("pubdate").nullsLast(),
                org.springframework.data.domain.Sort.Order.desc("id")
        )))))
                .thenReturn(new PageImpl<>(List.of(video)));
        when(videoCategoryRepository.findAllByVideoIdIn(List.of(1L))).thenReturn(List.of(category));
        when(userMarkRepository.findAllByVideoIdIn(List.of(1L))).thenReturn(List.of(mark));
        when(snapshotRepository.findAllByVideoIdIn(List.of(1L))).thenReturn(List.of(snapshot));
        when(demoModeService.currentInterestMode()).thenReturn("hybrid");

        ApiResponse<List<VideoDTO>> response = videoService.listVideos("知识", 9, true, false, null, null, "sql_like", 0, 10);

        assertThat(response.data).hasSize(1);
        assertThat(response.data.get(0).title).isEqualTo("Demo");
        assertThat(response.data.get(0).category).isEqualTo("知识");
        assertThat(response.data.get(0).secondaryCategory).isEqualTo("科学科普");
        assertThat(response.data.get(0).watched).isTrue();
        assertThat(response.data.get(0).notInterested).isFalse();
        assertThat(response.data.get(0).clickCount).isEqualTo(2);
    }

    @Test
    void listVideosTreatsCategorySentinelAsUnfiltered() {
        Video video = new Video();
        video.id = 2L;
        video.title = "Sentinel Demo";

        when(videoRepository.findAll(any(Specification.class), eq(PageRequest.of(0, 10, org.springframework.data.domain.Sort.by(
                org.springframework.data.domain.Sort.Order.desc("pubdate").nullsLast(),
                org.springframework.data.domain.Sort.Order.desc("id")
        )))))
                .thenReturn(new PageImpl<>(List.of(video)));
        when(videoCategoryRepository.findAllByVideoIdIn(List.of(2L))).thenReturn(List.of());
        when(userMarkRepository.findAllByVideoIdIn(List.of(2L))).thenReturn(List.of());
        when(snapshotRepository.findAllByVideoIdIn(List.of(2L))).thenReturn(List.of());
        when(categoryService.resolvePrimaryGroup(video)).thenReturn("综合其他");
        when(categoryService.resolveSecondaryLabel(video)).thenReturn("综合其他");
        when(demoModeService.currentInterestMode()).thenReturn("hybrid");

        ApiResponse<List<VideoDTO>> response = videoService.listVideos("全部分区", null, null, null, null, null, "sql_like", 0, 10);

        assertThat(response.data).hasSize(1);
        assertThat(response.total).isEqualTo(1);
    }

    @Test
    void listVideosPassesRealCategoryFilterToRepositorySpecification() {
        when(videoRepository.findAll(any(Specification.class), any(PageRequest.class)))
                .thenReturn(new PageImpl<>(List.of()));

        videoService.listVideos("影视", null, null, null, null, null, "sql_like", 0, 10);

        verify(videoRepository).findAll(argThat((Specification<Video> specification) -> specification != null), any(PageRequest.class));
    }

    @Test
    void importWeeklyUpsertsWeeklyAndVideos() {
        WeeklyImportRequest request = new WeeklyImportRequest();
        request.rawText = """
                {
                  "code": 0,
                  "data": {
                    "config": {
                      "number": 364,
                      "subject": "神级AI纯爱电影",
                      "stime": 1772726400,
                      "name": "2026第364期 03.06 - 03.12",
                      "label": "第364期(0313更新)"
                    },
                    "list": [
                      {
                        "bvid": "BV1DFNTzPEAk",
                        "title": "《鸽羽》",
                        "pic": "cover.jpg",
                        "duration": 590,
                        "tname": "影视剪辑",
                        "tnamev2": "影视正片搬运",
                        "pid_name_v2": "影视",
                        "rcmd_reason": "这集真神了",
                        "pubdate": 1772940593,
                        "short_link_v2": "https://b23.tv/BV1DFNTzPEAk",
                        "owner": {
                          "name": "孤独的xx",
                          "mid": 398704314
                        },
                        "stat": {
                          "view": 2545148,
                          "like": 363183
                        }
                      }
                    ]
                  }
                }
                """;

        when(weeklyRepository.findByNumber(364)).thenReturn(Optional.empty());
        when(videoRepository.findByBvid("BV1DFNTzPEAk")).thenReturn(Optional.empty());
        when(weeklyRepository.save(any(Weekly.class))).thenAnswer(invocation -> {
            Weekly weekly = invocation.getArgument(0);
            weekly.id = 1L;
            return weekly;
        });
        when(videoRepository.save(any(Video.class))).thenAnswer(invocation -> {
            Video saved = invocation.getArgument(0);
            saved.id = 2L;
            return saved;
        });
        when(categoryService.refreshSnapshot(any(Video.class))).thenAnswer(invocation -> {
            Video input = invocation.getArgument(0);
            VideoCategorySnapshot snapshot = new VideoCategorySnapshot();
            snapshot.videoId = input.id;
            snapshot.primaryGroup = "影视";
            snapshot.secondaryLabel = "影视";
            return snapshot;
        });

        ApiResponse<?> response = videoService.importWeekly(request);

        assertThat(response.status).isEqualTo("success");
        verify(weeklyRepository).save(argThat(weekly ->
                weekly.number.equals(364) &&
                        "神级AI纯爱电影".equals(weekly.subject) &&
                        "2026第364期 03.06 - 03.12".equals(weekly.name) &&
                        "第364期(0313更新)".equals(weekly.label)
        ));
        verify(videoRepository).save(argThat(video ->
                "BV1DFNTzPEAk".equals(video.bvid) &&
                        "《鸽羽》".equals(video.title) &&
                        "影视剪辑".equals(video.tname) &&
                        "影视正片搬运".equals(video.tnamev2) &&
                        "影视".equals(video.pidNameV2) &&
                        video.weekNumber.equals(364)
        ));
        verify(videoCategoryRepository).deleteAllByVideoId(2L);
        verify(videoCategoryRepository, times(1)).save(any(VideoCategory.class));
    }

    @Test
    void recordVideoClickCreatesInterestedMarkOnFirstClick() {
        Video video = new Video();
        video.id = 8L;

        when(videoRepository.findById(8L)).thenReturn(Optional.of(video));
        when(userMarkRepository.findByVideoId(8L)).thenReturn(Optional.empty());

        ApiResponse<Void> response = videoService.recordVideoClick(8L);

        assertThat(response.status).isEqualTo("success");
        verify(userMarkRepository).save(argThat(mark ->
                mark.videoId.equals(8L) &&
                        Integer.valueOf(1).equals(mark.clickCount) &&
                        mark.interestState == InterestState.INTERESTED &&
                        mark.lastClickedAt != null &&
                        mark.watchState == null &&
                        mark.watched == null
        ));
    }

    @Test
    void recordVideoClickIncrementsWithoutResettingWatchState() {
        Video video = new Video();
        video.id = 9L;

        UserMark mark = new UserMark();
        mark.videoId = 9L;
        mark.clickCount = 2;
        mark.watched = true;
        mark.watchState = WatchState.WATCHED;
        mark.interestState = InterestState.INTERESTED;
        mark.lastClickedAt = LocalDateTime.now().minusDays(1);

        when(videoRepository.findById(9L)).thenReturn(Optional.of(video));
        when(userMarkRepository.findByVideoId(9L)).thenReturn(Optional.of(mark));

        videoService.recordVideoClick(9L);

        verify(userMarkRepository).save(argThat(saved ->
                saved == mark &&
                        Integer.valueOf(3).equals(saved.clickCount) &&
                        saved.watchState == WatchState.WATCHED &&
                        Boolean.TRUE.equals(saved.watched) &&
                        saved.lastClickedAt != null &&
                        saved.lastClickedAt.isAfter(LocalDateTime.now().minusMinutes(1))
        ));
    }

    @Test
    void recordVideoClickDoesNotOverrideNotInterestedState() {
        Video video = new Video();
        video.id = 10L;

        UserMark mark = new UserMark();
        mark.videoId = 10L;
        mark.clickCount = 1;
        mark.interestState = InterestState.NOT_INTERESTED;

        when(videoRepository.findById(10L)).thenReturn(Optional.of(video));
        when(userMarkRepository.findByVideoId(10L)).thenReturn(Optional.of(mark));

        videoService.recordVideoClick(10L);

        verify(userMarkRepository).save(argThat(saved ->
                saved == mark &&
                        Integer.valueOf(2).equals(saved.clickCount) &&
                        saved.interestState == InterestState.NOT_INTERESTED
        ));
    }
}
