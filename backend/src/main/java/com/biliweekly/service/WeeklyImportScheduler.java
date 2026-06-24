package com.biliweekly.service;

import com.biliweekly.config.WeeklyImportQueueProperties;
import com.biliweekly.entity.WeeklyImportStatus;
import com.biliweekly.entity.WeeklyImportTask;
import com.biliweekly.repository.WeeklyRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

@Service
public class WeeklyImportScheduler {

    private static final int DEFAULT_START_NUMBER = 375;

    private final WeeklyRepository weeklyRepository;
    private final WeeklyImportTaskService taskService;
    private final BiliWeeklyFetchService fetchService;
    private final WeeklyImportDispatcher importDispatcher;
    private final WeeklyImportQueueProperties queueProperties;

    public WeeklyImportScheduler(WeeklyRepository weeklyRepository,
                                 WeeklyImportTaskService taskService,
                                 BiliWeeklyFetchService fetchService,
                                 WeeklyImportDispatcher importDispatcher,
                                 WeeklyImportQueueProperties queueProperties) {
        this.weeklyRepository = weeklyRepository;
        this.taskService = taskService;
        this.fetchService = fetchService;
        this.importDispatcher = importDispatcher;
        this.queueProperties = queueProperties;
    }

    @Scheduled(cron = "0 0 8 ? * SUN", zone = "Asia/Shanghai")
    public void scheduleNextWeeklyImport() {
        enqueueNextWeeklyImport();
    }

    public WeeklyImportTask enqueueNextWeeklyImport() {
        Integer nextNumber = resolveNextNumber();
        return enqueueWeeklyImport(nextNumber);
    }

    public WeeklyImportTask enqueueWeeklyImport(Integer number) {
        if (taskService.hasActiveOrSuccessfulTask(number)) {
            return null;
        }

        String url = buildUrl(number);
        WeeklyImportTask task = taskService.createPendingTask(number, url);

        try {
            taskService.updateStatus(task.id, WeeklyImportStatus.FETCHING);
            String rawText = fetchService.fetch(url);
            taskService.markQueued(task.id, rawText);
            importDispatcher.dispatch(task, number, url);
            return taskService.getTask(task.id);
        } catch (RuntimeException error) {
            taskService.markFailed(task.id, error.getMessage());
            throw error;
        }
    }

    public Integer resolveNextNumber() {
        return weeklyRepository.findMaxNumber()
                .map(number -> number + 1)
                .orElse(DEFAULT_START_NUMBER);
    }

    public String buildUrl(Integer number) {
        return String.format(queueProperties.getUrlTemplate(), number);
    }
}
