package com.biliweekly.service;

import com.biliweekly.config.WeeklyImportQueueProperties;
import com.biliweekly.entity.WeeklyImportTask;
import com.biliweekly.repository.WeeklyRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class WeeklyImportSchedulerTest {

    private WeeklyRepository weeklyRepository;
    private WeeklyImportTaskService taskService;
    private BiliWeeklyFetchService fetchService;
    private WeeklyImportDispatcher importDispatcher;
    private WeeklyImportScheduler scheduler;

    @BeforeEach
    void setUp() {
        weeklyRepository = mock(WeeklyRepository.class);
        taskService = mock(WeeklyImportTaskService.class);
        fetchService = mock(BiliWeeklyFetchService.class);
        importDispatcher = mock(WeeklyImportDispatcher.class);

        WeeklyImportQueueProperties properties = new WeeklyImportQueueProperties();
        properties.setExchange("bili.weekly.import.exchange");
        properties.setRoutingKey("bili.weekly.import");
        properties.setUrlTemplate("https://api.bilibili.com/x/web-interface/popular/series/one?number=%d&web_location=333.934&w_rid=6c5708a48d902b716607ad73d2a26d29&wts=1779682120");

        scheduler = new WeeklyImportScheduler(
                weeklyRepository,
                taskService,
                fetchService,
                importDispatcher,
                properties
        );
    }

    @Test
    void maxWeeklyNumber374GeneratesNextNumber375Url() {
        when(weeklyRepository.findMaxNumber()).thenReturn(Optional.of(374));

        assertThat(scheduler.resolveNextNumber()).isEqualTo(375);
        assertThat(scheduler.buildUrl(375)).contains("number=375");
    }

    @Test
    void existingTaskSkipsFetchAndQueue() {
        when(taskService.hasActiveOrSuccessfulTask(375)).thenReturn(true);

        WeeklyImportTask task = scheduler.enqueueWeeklyImport(375);

        assertThat(task).isNull();
        verify(fetchService, never()).fetch(any());
        verify(importDispatcher, never()).dispatch(any(), any(), any());
    }

    @Test
    void localModeDoesNotNeedRabbitTemplateAndDispatchesImport() {
        WeeklyImportTask task = new WeeklyImportTask();
        task.id = 8L;
        task.weekNumber = 375;
        when(taskService.hasActiveOrSuccessfulTask(375)).thenReturn(false);
        when(taskService.createPendingTask(375, scheduler.buildUrl(375))).thenReturn(task);
        when(fetchService.fetch(scheduler.buildUrl(375))).thenReturn("{\"code\":0}");
        when(taskService.getTask(8L)).thenReturn(task);

        WeeklyImportTask result = scheduler.enqueueWeeklyImport(375);

        assertThat(result).isSameAs(task);
        verify(taskService).markQueued(8L, "{\"code\":0}");
        verify(importDispatcher).dispatch(task, 375, scheduler.buildUrl(375));
    }

    @Test
    void fetchFailureMarksTaskFailed() {
        WeeklyImportTask task = new WeeklyImportTask();
        task.id = 8L;
        task.weekNumber = 375;
        when(taskService.hasActiveOrSuccessfulTask(375)).thenReturn(false);
        when(taskService.createPendingTask(375, scheduler.buildUrl(375))).thenReturn(task);
        when(fetchService.fetch(scheduler.buildUrl(375))).thenThrow(new RuntimeException("接口失败"));

        assertThatThrownBy(() -> scheduler.enqueueWeeklyImport(375))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("接口失败");

        verify(taskService).markFailed(8L, "接口失败");
    }
}
