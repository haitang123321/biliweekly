package com.biliweekly.repository;

import com.biliweekly.entity.VideoCategorySnapshot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface VideoCategorySnapshotRepository extends JpaRepository<VideoCategorySnapshot, Long> {
    Optional<VideoCategorySnapshot> findByVideoId(Long videoId);

    List<VideoCategorySnapshot> findAllByVideoIdIn(Collection<Long> videoIds);

    @Query("select s.primaryGroup, count(s.id) from VideoCategorySnapshot s group by s.primaryGroup order by count(s.id) desc")
    List<Object[]> aggregateByPrimaryGroup();
}
