package com.biliweekly.dto;

import java.time.LocalDateTime;

public class WeeklyImportMessage {
    public Long taskId;
    public Integer number;
    public String url;
    public LocalDateTime triggeredAt;
    public String source;

    public WeeklyImportMessage() {
    }

    public WeeklyImportMessage(Long taskId, Integer number, String url, LocalDateTime triggeredAt, String source) {
        this.taskId = taskId;
        this.number = number;
        this.url = url;
        this.triggeredAt = triggeredAt;
        this.source = source;
    }
}
