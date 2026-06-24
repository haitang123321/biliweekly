package com.biliweekly.service;

import com.biliweekly.dto.ApiResponse;
import com.biliweekly.dto.WeeklyImportRequest;
import com.biliweekly.dto.WeeklyImportResponse;
import com.biliweekly.entity.WeeklyImportStatus;
import com.biliweekly.entity.WeeklyImportTask;
import org.springframework.stereotype.Service;

@Service
public class WeeklyImportProcessor {

    private final WeeklyImportTaskService taskService;
    private final VideoService videoService;
    private final NotificationService notificationService;

    public WeeklyImportProcessor(WeeklyImportTaskService taskService,
                                 VideoService videoService,
                                 NotificationService notificationService) {
        this.taskService = taskService;
        this.videoService = videoService;
        this.notificationService = notificationService;
    }

    public void process(Long taskId) {
        WeeklyImportTask task = taskService.getTask(taskId);

        try {
            taskService.updateStatus(task.id, WeeklyImportStatus.IMPORTING);
            WeeklyImportRequest request = new WeeklyImportRequest();
            request.rawText = task.rawText;
            ApiResponse<WeeklyImportResponse> response = videoService.importWeekly(request);
            WeeklyImportResponse data = response.data;
            taskService.markSuccess(task.id, data.total, data.imported, data.updated);
            if (data != null && data.week != null && data.week.number != null) {
                notificationService.createWeeklyUpdateNotification(data.week.number);
            }
        } catch (RuntimeException error) {
            taskService.markFailed(task.id, error.getMessage());
            throw error;
        }
    }
}
