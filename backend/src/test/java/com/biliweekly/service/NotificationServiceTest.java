package com.biliweekly.service;

import com.biliweekly.dto.ApiResponse;
import com.biliweekly.dto.NotificationDTO;
import com.biliweekly.dto.NotificationUnreadDTO;
import com.biliweekly.entity.UserNotification;
import com.biliweekly.repository.UserNotificationRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class NotificationServiceTest {

    @Mock
    private UserNotificationRepository notificationRepository;

    @InjectMocks
    private NotificationService notificationService;

    @Test
    void listReturnsEmptyStateWhenNoNotificationsExist() {
        when(notificationRepository.findAllByUserIdOrderByCreatedAtDesc(
                NotificationService.DEFAULT_USER_ID,
                PageRequest.of(0, 20, Sort.by("createdAt").descending())))
                .thenReturn(new PageImpl<>(List.of()));
        when(notificationRepository.countByUserId(NotificationService.DEFAULT_USER_ID)).thenReturn(0L);

        ApiResponse<List<NotificationDTO>> response = notificationService.list(0, 20);

        assertThat(response.data).isEmpty();
        assertThat(response.total).isZero();
    }

    @Test
    void unreadCountReturnsZeroWhenNoNotificationsExist() {
        when(notificationRepository.countByUserIdAndIsReadFalse(NotificationService.DEFAULT_USER_ID)).thenReturn(0L);

        ApiResponse<NotificationUnreadDTO> response = notificationService.unreadCount();

        assertThat(response.data.unreadCount).isZero();
    }

    @Test
    void createWeeklyUpdateNotificationPersistsUnreadNotification() {
        when(notificationRepository.findByDedupeKey("weekly-update-365")).thenReturn(Optional.empty());

        notificationService.createWeeklyUpdateNotification(365);

        ArgumentCaptor<UserNotification> captor = ArgumentCaptor.forClass(UserNotification.class);
        verify(notificationRepository).save(captor.capture());
        UserNotification saved = captor.getValue();
        assertThat(saved.userId).isEqualTo(NotificationService.DEFAULT_USER_ID);
        assertThat(saved.type).isEqualTo("WEEKLY_UPDATE");
        assertThat(saved.title).isEqualTo("第 365 期每周必看已更新");
        assertThat(saved.payloadJson).isEqualTo("{\"weekNumber\":365}");
        assertThat(saved.isRead).isFalse();
    }

    @Test
    void createWeeklyUpdateNotificationSkipsDuplicateDedupeKey() {
        UserNotification existing = new UserNotification();
        existing.id = 99L;
        when(notificationRepository.findByDedupeKey("weekly-update-365")).thenReturn(Optional.of(existing));

        notificationService.createWeeklyUpdateNotification(365);

        verify(notificationRepository, never()).save(any(UserNotification.class));
    }

    @Test
    void markReadUpdatesOnlyTargetNotification() {
        UserNotification notification = new UserNotification();
        notification.id = 10L;
        notification.isRead = false;

        when(notificationRepository.findById(10L)).thenReturn(Optional.of(notification));

        notificationService.markRead(10L);

        verify(notificationRepository).save(notification);
        assertThat(notification.isRead).isTrue();
        assertThat(notification.readAt).isNotNull();
    }

    @Test
    void markAllReadUpdatesOnlyDefaultUserNotifications() {
        UserNotification defaultUser = new UserNotification();
        defaultUser.id = 1L;
        defaultUser.userId = NotificationService.DEFAULT_USER_ID;
        defaultUser.isRead = false;

        UserNotification otherUser = new UserNotification();
        otherUser.id = 2L;
        otherUser.userId = 2;
        otherUser.isRead = false;

        UserNotification alreadyRead = new UserNotification();
        alreadyRead.id = 3L;
        alreadyRead.userId = NotificationService.DEFAULT_USER_ID;
        alreadyRead.isRead = true;
        alreadyRead.readAt = LocalDateTime.now().minusDays(1);

        when(notificationRepository.findAll()).thenReturn(List.of(defaultUser, otherUser, alreadyRead));

        notificationService.markAllRead();

        ArgumentCaptor<List<UserNotification>> captor = ArgumentCaptor.forClass(List.class);
        verify(notificationRepository).saveAll(captor.capture());
        List<UserNotification> saved = captor.getValue();
        assertThat(saved).containsExactly(defaultUser, alreadyRead);
        assertThat(defaultUser.isRead).isTrue();
        assertThat(defaultUser.readAt).isNotNull();
        assertThat(otherUser.isRead).isFalse();
        assertThat(alreadyRead.readAt).isNotNull();
    }
}
