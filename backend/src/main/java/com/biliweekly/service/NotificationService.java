package com.biliweekly.service;

import com.biliweekly.dto.ApiResponse;
import com.biliweekly.dto.NotificationDTO;
import com.biliweekly.dto.NotificationUnreadDTO;
import com.biliweekly.entity.UserNotification;
import com.biliweekly.repository.UserNotificationRepository;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class NotificationService {

    public static final int DEFAULT_USER_ID = 1;

    private final UserNotificationRepository notificationRepository;

    public NotificationService(UserNotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    @CacheEvict(value = {"notificationsUnread", "notificationsList"}, allEntries = true)
    public void createWeeklyUpdateNotification(Integer weekNumber) {
        String dedupeKey = "weekly-update-" + weekNumber;
        if (notificationRepository.findByDedupeKey(dedupeKey).isPresent()) {
            return;
        }

        UserNotification notification = new UserNotification();
        notification.userId = DEFAULT_USER_ID;
        notification.type = "WEEKLY_UPDATE";
        notification.title = "第 " + weekNumber + " 期每周必看已更新";
        notification.content = "最新一期视频已经导入完成，可以去查看和标记观看状态。";
        notification.payloadJson = "{\"weekNumber\":" + weekNumber + "}";
        notification.dedupeKey = dedupeKey;
        notification.isRead = false;
        notificationRepository.save(notification);
    }

    @Cacheable(value = "notificationsList", key = "#page + '-' + #size")
    public ApiResponse<List<NotificationDTO>> list(int page, int size) {
        List<NotificationDTO> items = notificationRepository.findAllByUserIdOrderByCreatedAtDesc(
                        DEFAULT_USER_ID,
                        PageRequest.of(page, size, Sort.by("createdAt").descending()))
                .stream()
                .map(this::toDTO)
                .toList();
        long total = notificationRepository.countByUserId(DEFAULT_USER_ID);
        return new ApiResponse<>(items, total);
    }

    @Cacheable(value = "notificationsUnread", key = "'default'")
    public ApiResponse<NotificationUnreadDTO> unreadCount() {
        return new ApiResponse<>(new NotificationUnreadDTO(notificationRepository.countByUserIdAndIsReadFalse(DEFAULT_USER_ID)));
    }

    @CacheEvict(value = {"notificationsUnread", "notificationsList"}, allEntries = true)
    public ApiResponse<Void> markRead(Long id) {
        UserNotification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("通知不存在"));
        notification.isRead = true;
        notification.readAt = LocalDateTime.now();
        notificationRepository.save(notification);
        return new ApiResponse<>("success", "通知已读");
    }

    @CacheEvict(value = {"notificationsUnread", "notificationsList"}, allEntries = true)
    public ApiResponse<Void> markAllRead() {
        List<UserNotification> notifications = notificationRepository.findAll().stream()
                .filter(item -> DEFAULT_USER_ID == item.userId)
                .toList();
        LocalDateTime now = LocalDateTime.now();
        notifications.forEach(item -> {
            item.isRead = true;
            item.readAt = Optional.ofNullable(item.readAt).orElse(now);
        });
        notificationRepository.saveAll(notifications);
        return new ApiResponse<>("success", "全部通知已读");
    }

    private NotificationDTO toDTO(UserNotification entity) {
        NotificationDTO dto = new NotificationDTO();
        dto.id = entity.id;
        dto.type = entity.type;
        dto.title = entity.title;
        dto.content = entity.content;
        dto.payloadJson = entity.payloadJson;
        dto.isRead = entity.isRead;
        dto.createdAt = entity.createdAt;
        dto.readAt = entity.readAt;
        return dto;
    }
}
