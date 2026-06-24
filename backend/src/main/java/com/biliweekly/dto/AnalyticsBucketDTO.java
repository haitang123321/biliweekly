package com.biliweekly.dto;

public class AnalyticsBucketDTO {
    public String label;
    public long value;

    public AnalyticsBucketDTO() {
    }

    public AnalyticsBucketDTO(String label, long value) {
        this.label = label;
        this.value = value;
    }
}
