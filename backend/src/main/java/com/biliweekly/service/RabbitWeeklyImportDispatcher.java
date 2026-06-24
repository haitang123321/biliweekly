package com.biliweekly.service;

import com.biliweekly.config.WeeklyImportQueueProperties;
import com.biliweekly.dto.WeeklyImportMessage;
import com.biliweekly.entity.WeeklyImportTask;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@ConditionalOnProperty(prefix = "bili.weekly.import", name = "mode", havingValue = "rabbit")
public class RabbitWeeklyImportDispatcher implements WeeklyImportDispatcher {

    private final RabbitTemplate rabbitTemplate;
    private final WeeklyImportQueueProperties queueProperties;

    public RabbitWeeklyImportDispatcher(RabbitTemplate rabbitTemplate, WeeklyImportQueueProperties queueProperties) {
        this.rabbitTemplate = rabbitTemplate;
        this.queueProperties = queueProperties;
    }

    @Override
    public void dispatch(WeeklyImportTask task, Integer weekNumber, String url) {
        WeeklyImportMessage message = new WeeklyImportMessage(
                task.id,
                weekNumber,
                url,
                LocalDateTime.now(),
                "AUTO_SCHEDULED"
        );
        rabbitTemplate.convertAndSend(
                queueProperties.getExchange(),
                queueProperties.getRoutingKey(),
                message
        );
    }
}
