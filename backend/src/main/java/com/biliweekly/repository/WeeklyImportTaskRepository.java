package com.biliweekly.repository;

import com.biliweekly.entity.WeeklyImportStatus;
import com.biliweekly.entity.WeeklyImportTask;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.Optional;

public interface WeeklyImportTaskRepository extends JpaRepository<WeeklyImportTask, Long> {
    boolean existsByWeekNumberAndStatusIn(Integer weekNumber, Collection<WeeklyImportStatus> statuses);

    Optional<WeeklyImportTask> findTopByOrderByCreatedAtDesc();
}
