package com.biliweekly.service;

import com.biliweekly.entity.WeeklyImportTask;

public interface WeeklyImportDispatcher {

    void dispatch(WeeklyImportTask task, Integer weekNumber, String url);
}
