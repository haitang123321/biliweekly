package com.biliweekly.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

@Entity
@Table(name = "watch_sync_batch")
public class WatchSyncBatch {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    public WatchSource source;

    @Column(name = "mode_name", nullable = false, length = 32)
    public String modeName;

    @Column(name = "success_count")
    public Integer successCount;

    @Column(name = "failure_count")
    public Integer failureCount;

    @Column(name = "matched_count")
    public Integer matchedCount;

    @Column(name = "unmatched_count")
    public Integer unmatchedCount;

    @Column(name = "sample_errors", columnDefinition = "TEXT")
    public String sampleErrors;

    @Column(name = "created_at", nullable = false)
    public LocalDateTime createdAt;

    @PrePersist
    void prePersist() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }
}
