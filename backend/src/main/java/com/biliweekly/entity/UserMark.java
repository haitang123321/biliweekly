package com.biliweekly.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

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

    @Enumerated(EnumType.STRING)
    @Column(name = "watch_state", length = 32)
    public WatchState watchState;

    @Enumerated(EnumType.STRING)
    @Column(name = "interest_state", length = 32)
    public InterestState interestState;

    @Enumerated(EnumType.STRING)
    @Column(name = "watch_source", length = 32)
    public WatchSource watchSource;

    @Column(name = "watch_synced_at")
    public LocalDateTime watchSyncedAt;

    @Column(name = "click_count")
    public Integer clickCount;

    @Column(name = "last_clicked_at")
    public LocalDateTime lastClickedAt;

    @Column(name = "interest_score")
    public Double interestScore;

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

    public WatchState getWatchState() {
        return watchState;
    }

    public InterestState getInterestState() {
        return interestState;
    }

    public WatchSource getWatchSource() {
        return watchSource;
    }

    public LocalDateTime getWatchSyncedAt() {
        return watchSyncedAt;
    }

    public Double getInterestScore() {
        return interestScore;
    }

    public Integer getClickCount() {
        return clickCount;
    }

    public LocalDateTime getLastClickedAt() {
        return lastClickedAt;
    }

    public String getNote() {
        return note;
    }
}
