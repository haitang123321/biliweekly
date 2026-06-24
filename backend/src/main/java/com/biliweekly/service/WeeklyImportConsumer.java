package com.biliweekly.service;

import com.biliweekly.dto.WeeklyImportMessage;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;

@Service
@ConditionalOnProperty(prefix = "bili.weekly.import", name = "mode", havingValue = "rabbit")
public class WeeklyImportConsumer {

    private final WeeklyImportProcessor processor;

    public WeeklyImportConsumer(WeeklyImportProcessor processor) {
        this.processor = processor;
    }

    @RabbitListener(queues = "${bili.weekly.import.queue}")
    public void consume(WeeklyImportMessage message) {
        processor.process(message.taskId);
    }
}
