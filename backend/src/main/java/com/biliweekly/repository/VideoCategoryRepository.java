package com.biliweekly.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.biliweekly.entity.VideoCategory;
import java.util.List;

public interface VideoCategoryRepository extends JpaRepository<VideoCategory, Long> {
    List<VideoCategory> findAllByVideoId(Long videoId);
    List<VideoCategory> findAllByVideoIdIn(List<Long> videoIds);
    List<VideoCategory> findAllByCategory(String category);
    void deleteAllByVideoId(Long videoId);
}
