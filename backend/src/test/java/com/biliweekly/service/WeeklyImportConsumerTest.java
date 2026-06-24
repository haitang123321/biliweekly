package com.biliweekly.service;

import com.biliweekly.dto.WeeklyImportMessage;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;

class WeeklyImportConsumerTest {

    private WeeklyImportProcessor processor;
    private WeeklyImportConsumer consumer;

    @BeforeEach
    void setUp() {
        processor = mock(WeeklyImportProcessor.class);
        consumer = new WeeklyImportConsumer(processor);
    }

    @Test
    void consumeDelegatesToProcessor() {
        WeeklyImportMessage message = new WeeklyImportMessage();
        message.taskId = 3L;

        consumer.consume(message);

        verify(processor).process(3L);
    }
}
