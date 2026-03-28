package com.biliweekly.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.biliweekly.entity.UserFavorite;
import java.util.List;

public interface UserFavoriteRepository extends JpaRepository<UserFavorite, Long> {
    List<UserFavorite> findAllByUserId(Integer userId);
    List<UserFavorite> findAllByVideoId(Long videoId);
}
