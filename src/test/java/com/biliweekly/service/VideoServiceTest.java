package com.biliweekly.service;

import com.biliweekly.dto.ApiResponse;
import com.biliweekly.dto.VideoDTO;
import com.biliweekly.entity.UserMark;
import com.biliweekly.entity.Video;
import com.biliweekly.entity.VideoCategory;
import com.biliweekly.repository.UserMarkRepository;
import com.biliweekly.repository.VideoCategoryRepository;
import com.biliweekly.repository.VideoRepository;
import com.biliweekly.repository.WeeklyRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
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

        when(videoRepository.findAll(any(Specification.class), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(video), Pageable.unpaged(), 1));
        when(videoCategoryRepository.findAllByVideoIdIn(List.of(1L))).thenReturn(List.of(category));
        when(userMarkRepository.findAllByVideoIdIn(List.of(1L))).thenReturn(List.of(mark));

        ApiResponse<List<VideoDTO>> response = videoService.listVideos("知识", 9, true, false, 0, 10);

        assertThat(response.data).hasSize(1);
        assertThat(response.data.get(0).title).isEqualTo("Demo");
        assertThat(response.data.get(0).category).isEqualTo("知识");
        assertThat(response.data.get(0).watched).isTrue();
        assertThat(response.data.get(0).notInterested).isFalse();
    }
}
