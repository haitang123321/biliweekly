package com.biliweekly.repository;

import com.biliweekly.entity.Video;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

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

    @Query("select max(v.weekNumber) from Video v")
    Integer findLatestWeekNumber();

    @Query(
            value = "select v from Video v where not exists (select s from VideoCategorySnapshot s where s.videoId = v.id)",
            countQuery = "select count(v.id) from Video v where not exists (select s from VideoCategorySnapshot s where s.videoId = v.id)"
    )
    Page<Video> findVideosMissingCategorySnapshots(Pageable pageable);

    @Query("select count(v.id) from Video v where not exists (select s from VideoCategorySnapshot s where s.videoId = v.id)")
    long countVideosMissingCategorySnapshots();

    @Query("select v.weekNumber, count(v.id) from Video v where v.weekNumber is not null group by v.weekNumber order by v.weekNumber asc")
    List<Object[]> aggregateByWeek();

    @Query("select v.author, count(v.id) from Video v where v.author is not null and v.author <> '' group by v.author order by count(v.id) desc")
    List<Object[]> aggregateByAuthor(Pageable pageable);
}
