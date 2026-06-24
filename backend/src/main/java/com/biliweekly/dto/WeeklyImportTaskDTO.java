package com.biliweekly.dto;

import com.biliweekly.entity.WeeklyImportStatus;

import java.time.LocalDateTime;

public class WeeklyImportTaskDTO {
    public Long id;
    public Integer weekNumber;
    public String sourceUrl;
    public WeeklyImportStatus status;
    public Integer total;
    public Integer imported;
    public Integer updated;
    public String errorMessage;
    public LocalDateTime createdAt;
    public LocalDateTime updatedAt;
}
