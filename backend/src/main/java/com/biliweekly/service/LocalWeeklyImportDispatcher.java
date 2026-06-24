package com.biliweekly.service;

import com.biliweekly.entity.WeeklyImportTask;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.beans.factory.DisposableBean;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;
import org.springframework.stereotype.Service;

import java.util.concurrent.ThreadPoolExecutor;

@Service
@ConditionalOnProperty(prefix = "bili.weekly.import", name = "mode", havingValue = "local", matchIfMissing = true)
public class LocalWeeklyImportDispatcher implements WeeklyImportDispatcher, DisposableBean {

    private static final Logger logger = LoggerFactory.getLogger(LocalWeeklyImportDispatcher.class);

    private final WeeklyImportProcessor processor;
    private final ThreadPoolTaskExecutor executor;

    public LocalWeeklyImportDispatcher(WeeklyImportProcessor processor,
                                       @Value("${bili.weekly.import.local.queue-capacity:10}") int queueCapacity) {
        this.processor = processor;
        this.executor = new ThreadPoolTaskExecutor();
        this.executor.setThreadNamePrefix("weekly-import-");
        this.executor.setCorePoolSize(1);
        this.executor.setMaxPoolSize(1);
        this.executor.setQueueCapacity(queueCapacity);
        this.executor.setRejectedExecutionHandler(new ThreadPoolExecutor.AbortPolicy());
        this.executor.initialize();
    }

    @Override
    public void dispatch(WeeklyImportTask task, Integer weekNumber, String url) {
        executor.execute(() -> {
            try {
                processor.process(task.id);
            } catch (RuntimeException error) {
                logger.warn("Local weekly import task {} failed: {}", task.id, error.getMessage());
            }
        });
    }

    @Override
    public void destroy() {
        executor.shutdown();
    }
}
