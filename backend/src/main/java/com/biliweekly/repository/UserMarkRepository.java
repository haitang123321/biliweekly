package com.biliweekly.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import com.biliweekly.entity.UserMark;
import java.util.List;
import java.util.Optional;

public interface UserMarkRepository extends JpaRepository<UserMark, Long> {
    Optional<UserMark> findByVideoId(Long videoId);
    List<UserMark> findAllByVideoId(Long videoId);
    List<UserMark> findAllByVideoIdIn(List<Long> videoIds);

    @Query("select count(um.id) from UserMark um where um.watchState = com.biliweekly.entity.WatchState.WATCHED")
    long countWatched();

    @Query("select count(um.id) from UserMark um where um.interestState = com.biliweekly.entity.InterestState.NOT_INTERESTED")
    long countNotInterested();

    @Query("select count(um.id) from UserMark um where um.interestState = com.biliweekly.entity.InterestState.FAVORITED")
    long countFavorited();
}
