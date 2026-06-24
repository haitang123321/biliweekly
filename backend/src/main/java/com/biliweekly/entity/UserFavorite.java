package com.biliweekly.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "user_favorites")
public class UserFavorite {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(name = "video_id")
    public Long videoId;

    @Column(name = "user_id")
    public Integer userId;

    public Long getId() {
        return id;
    }

    public Long getVideoId() {
        return videoId;
    }

    public Integer getUserId() {
        return userId;
    }

}
