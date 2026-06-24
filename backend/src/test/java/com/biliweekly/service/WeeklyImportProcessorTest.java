package com.biliweekly.service;

import com.biliweekly.dto.ApiResponse;
import com.biliweekly.dto.WeeklyImportResponse;
import com.biliweekly.entity.WeeklyImportStatus;
import com.biliweekly.entity.WeeklyImportTask;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class WeeklyImportProcessorTest {

    private WeeklyImportTaskService taskService;
    private VideoService videoService;
    private NotificationService notificationService;
    private WeeklyImportProcessor processor;

    @BeforeEach
    void setUp() {
        taskService = mock(WeeklyImportTaskService.class);
        videoService = mock(VideoService.class);
        notificationService = mock(NotificationService.class);
        processor = new WeeklyImportProcessor(taskService, videoService, notificationService);
    }

    @Test
    void successfulImportMarksTaskSuccess() {
        WeeklyImportTask task = new WeeklyImportTask();
        task.id = 3L;
        task.rawText = "{\"code\":0}";
        when(taskService.getTask(3L)).thenReturn(task);

        WeeklyImportResponse response = new WeeklyImportResponse();
        response.total = 10;
        response.imported = 7;
        response.updated = 3;
        response.week = new com.biliweekly.dto.WeekOptionDTO();
        response.week.number = 365;
        when(videoService.importWeekly(any())).thenReturn(new ApiResponse<>(response));

        processor.process(3L);

        verify(taskService).updateStatus(3L, WeeklyImportStatus.IMPORTING);
        verify(taskService).markSuccess(3L, 10, 7, 3);
        verify(notificationService).createWeeklyUpdateNotification(365);
    }

    @Test
    void failedImportMarksTaskFailedAndRethrowsForRabbitRetry() {
        WeeklyImportTask task = new WeeklyImportTask();
        task.id = 4L;
        task.rawText = "{}";
        when(taskService.getTask(4L)).thenReturn(task);
        when(videoService.importWeekly(any())).thenThrow(new RuntimeException("导入失败"));

        assertThatThrownBy(() -> processor.process(4L))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("导入失败");

        verify(taskService).markFailed(4L, "导入失败");
        verify(notificationService, never()).createWeeklyUpdateNotification(org.mockito.ArgumentMatchers.anyInt());
    }
}
