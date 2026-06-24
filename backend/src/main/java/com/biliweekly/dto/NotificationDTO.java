package com.biliweekly.dto;

import java.time.LocalDateTime;

public class NotificationDTO {
    public Long id;
    public String type;
    public String title;
    public String content;
    public String payloadJson;
    public Boolean isRead;
    public LocalDateTime createdAt;
    public LocalDateTime readAt;
}
