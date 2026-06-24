package com.biliweekly.service;

import com.biliweekly.config.WeeklyImportQueueProperties;
import com.biliweekly.dto.WeeklyImportMessage;
import com.biliweekly.entity.WeeklyImportTask;
import org.junit.jupiter.api.Test;
import org.springframework.amqp.rabbit.core.RabbitTemplate;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;

class RabbitWeeklyImportDispatcherTest {

    @Test
    void dispatchSendsMessageToConfiguredExchangeAndRoutingKey() {
        RabbitTemplate rabbitTemplate = mock(RabbitTemplate.class);
        WeeklyImportQueueProperties properties = new WeeklyImportQueueProperties();
        properties.setExchange("bili.weekly.import.exchange");
        properties.setRoutingKey("bili.weekly.import");

        RabbitWeeklyImportDispatcher dispatcher = new RabbitWeeklyImportDispatcher(rabbitTemplate, properties);

        WeeklyImportTask task = new WeeklyImportTask();
        task.id = 9L;
        dispatcher.dispatch(task, 375, "https://example.test/weekly/375");

        verify(rabbitTemplate).convertAndSend(
                eq("bili.weekly.import.exchange"),
                eq("bili.weekly.import"),
                any(WeeklyImportMessage.class)
        );
    }
}
