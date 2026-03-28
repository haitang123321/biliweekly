package com.biliweekly.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "user_mark")
public class UserMark {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(name = "video_id")
    public Long videoId;

    public Boolean watched;

    @Column(name = "not_interested")
    public Boolean notInterested;

    @Column(columnDefinition = "TEXT")
    public String note;

    public Long getId() {
        return id;
    }

    public Long getVideoId() {
        return videoId;
    }

    public Boolean getWatched() {
        return watched;
    }

    public Boolean getNotInterested() {
        return notInterested;
    }

    public String getNote() {
        return note;
    }

}
