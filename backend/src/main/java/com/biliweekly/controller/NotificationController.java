package com.biliweekly.controller;

import com.biliweekly.dto.ApiResponse;
import com.biliweekly.dto.NotificationDTO;
import com.biliweekly.dto.NotificationUnreadDTO;
import com.biliweekly.service.NotificationService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public ApiResponse<List<NotificationDTO>> list(@RequestParam(defaultValue = "0") int page,
                                                   @RequestParam(defaultValue = "20") int size) {
        return notificationService.list(page, size);
    }

    @GetMapping("/unread-count")
    public ApiResponse<NotificationUnreadDTO> unreadCount() {
        return notificationService.unreadCount();
    }

    @PutMapping("/{id}/read")
    public ApiResponse<Void> markRead(@PathVariable Long id) {
        return notificationService.markRead(id);
    }

    @PutMapping("/read-all")
    public ApiResponse<Void> markAllRead() {
        return notificationService.markAllRead();
    }
}
