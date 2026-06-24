package com.biliweekly.dto;

import java.time.LocalDateTime;

public class WatchSyncBatchDTO {
    public Long id;
    public String source;
    public String modeName;
    public Integer successCount;
    public Integer failureCount;
    public Integer matchedCount;
    public Integer unmatchedCount;
    public String sampleErrors;
    public LocalDateTime createdAt;
}
