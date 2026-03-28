package com.biliweekly.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.biliweekly.entity.UserMark;
import java.util.List;
import java.util.Optional;

public interface UserMarkRepository extends JpaRepository<UserMark, Long> {
    Optional<UserMark> findByVideoId(Long videoId);
    List<UserMark> findAllByVideoId(Long videoId);
    List<UserMark> findAllByVideoIdIn(List<Long> videoIds);
}
