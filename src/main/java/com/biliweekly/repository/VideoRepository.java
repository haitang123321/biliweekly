package com.biliweekly.repository;

import com.biliweekly.entity.Video;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface VideoRepository extends JpaRepository<Video, Long>, JpaSpecificationExecutor<Video> {

    Optional<Video> findByBvid(String bvid);

    List<Video> findByWeekNumber(Integer weekNumber);

    @Query("SELECT v FROM Video v WHERE v.weekNumber = :weekNumber AND (:category IS NULL OR EXISTS " +
            "(SELECT vc FROM VideoCategory vc WHERE vc.videoId = v.id AND vc.category = :category))")
    List<Video> findByWeekNumberAndCategory(@Param("weekNumber") Integer weekNumber,
                                            @Param("category") String category);

    @Query("SELECT DISTINCT v FROM Video v LEFT JOIN UserMark um ON v.id = um.videoId " +
            "WHERE (:watched IS NULL OR um.watched = :watched)")
    List<Video> findByWatchedStatus(@Param("watched") Boolean watched);

    @Query("SELECT DISTINCT v FROM Video v LEFT JOIN UserMark um ON v.id = um.videoId " +
            "WHERE (:notInterested IS NULL OR um.notInterested = :notInterested)")
    List<Video> findByNotInterestedStatus(@Param("notInterested") Boolean notInterested);
}
