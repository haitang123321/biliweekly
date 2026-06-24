package com.biliweekly.service;

import com.biliweekly.dto.DemoSettingsDTO;
import org.springframework.stereotype.Service;

import java.util.Locale;
import java.util.concurrent.atomic.AtomicReference;

@Service
public class DemoModeService {

    private final AtomicReference<String> watchSyncMode = new AtomicReference<>("manual");
    private final AtomicReference<String> interestMode = new AtomicReference<>("hybrid");

    public DemoSettingsDTO getSettings() {
        DemoSettingsDTO dto = new DemoSettingsDTO();
        dto.watchSyncMode = watchSyncMode.get();
        dto.interestMode = interestMode.get();
        return dto;
    }

    public DemoSettingsDTO updateSettings(DemoSettingsDTO request) {
        if (request.watchSyncMode != null && !request.watchSyncMode.isBlank()) {
            watchSyncMode.set(normalize(request.watchSyncMode));
        }
        if (request.interestMode != null && !request.interestMode.isBlank()) {
            interestMode.set(normalize(request.interestMode));
        }
        return getSettings();
    }

    public String currentWatchSyncMode() {
        return watchSyncMode.get();
    }

    public String currentInterestMode() {
        return interestMode.get();
    }

    private String normalize(String value) {
        return value.trim().toLowerCase(Locale.ROOT);
    }
}
