package com.biliweekly.service;

import com.biliweekly.dto.ApiResponse;
import com.biliweekly.dto.WeeklyImportTaskDTO;
import com.biliweekly.entity.WeeklyImportStatus;
import com.biliweekly.entity.WeeklyImportTask;
import com.biliweekly.repository.WeeklyImportTaskRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.Collection;
import java.util.List;

@Service
public class WeeklyImportTaskService {

    private final WeeklyImportTaskRepository taskRepository;

    public WeeklyImportTaskService(WeeklyImportTaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    public boolean hasActiveOrSuccessfulTask(Integer weekNumber) {
        Collection<WeeklyImportStatus> statuses = List.of(
                WeeklyImportStatus.PENDING,
                WeeklyImportStatus.FETCHING,
                WeeklyImportStatus.QUEUED,
                WeeklyImportStatus.IMPORTING,
                WeeklyImportStatus.SUCCESS
        );
        return taskRepository.existsByWeekNumberAndStatusIn(weekNumber, statuses);
    }

    public WeeklyImportTask createPendingTask(Integer weekNumber, String url) {
        WeeklyImportTask task = new WeeklyImportTask();
        task.weekNumber = weekNumber;
        task.sourceUrl = url;
        task.status = WeeklyImportStatus.PENDING;
        return taskRepository.save(task);
    }

    public WeeklyImportTask updateStatus(Long taskId, WeeklyImportStatus status) {
        WeeklyImportTask task = getTask(taskId);
        task.status = status;
        if (status != WeeklyImportStatus.FAILED) {
            task.errorMessage = null;
        }
        return taskRepository.save(task);
    }

    public WeeklyImportTask markQueued(Long taskId, String rawText) {
        WeeklyImportTask task = getTask(taskId);
        task.status = WeeklyImportStatus.QUEUED;
        task.rawText = rawText;
        task.errorMessage = null;
        return taskRepository.save(task);
    }

    public WeeklyImportTask markSuccess(Long taskId, Integer total, Integer imported, Integer updated) {
        WeeklyImportTask task = getTask(taskId);
        task.status = WeeklyImportStatus.SUCCESS;
        task.total = total;
        task.imported = imported;
        task.updated = updated;
        task.errorMessage = null;
        return taskRepository.save(task);
    }

    public WeeklyImportTask markFailed(Long taskId, String errorMessage) {
        WeeklyImportTask task = getTask(taskId);
        task.status = WeeklyImportStatus.FAILED;
        task.errorMessage = truncate(errorMessage, 2000);
        return taskRepository.save(task);
    }

    public ApiResponse<List<WeeklyImportTaskDTO>> listTasks(int page, int size) {
        Page<WeeklyImportTask> taskPage = taskRepository.findAll(
                PageRequest.of(page, size, Sort.by("createdAt").descending())
        );
        List<WeeklyImportTaskDTO> tasks = taskPage.getContent().stream()
                .map(this::toDTO)
                .toList();
        return new ApiResponse<>(tasks, taskPage.getTotalElements());
    }

    public WeeklyImportTask getTask(Long taskId) {
        return taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("导入任务不存在"));
    }

    private WeeklyImportTaskDTO toDTO(WeeklyImportTask task) {
        WeeklyImportTaskDTO dto = new WeeklyImportTaskDTO();
        dto.id = task.id;
        dto.weekNumber = task.weekNumber;
        dto.sourceUrl = task.sourceUrl;
        dto.status = task.status;
        dto.total = task.total;
        dto.imported = task.imported;
        dto.updated = task.updated;
        dto.errorMessage = task.errorMessage;
        dto.createdAt = task.createdAt;
        dto.updatedAt = task.updatedAt;
        return dto;
    }

    private String truncate(String value, int maxLength) {
        if (value == null || value.length() <= maxLength) {
            return value;
        }
        return value.substring(0, maxLength);
    }
}
