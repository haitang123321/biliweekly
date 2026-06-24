package com.biliweekly.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "video_category_snapshot")
public class VideoCategorySnapshot {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(name = "video_id", nullable = false, unique = true)
    public Long videoId;

    @Column(name = "primary_group", nullable = false, length = 64)
    public String primaryGroup;

    @Column(name = "secondary_label", length = 255)
    public String secondaryLabel;

    @Column(name = "rule_id")
    public Long ruleId;
}
