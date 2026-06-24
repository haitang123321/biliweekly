package com.biliweekly.controller;

import com.biliweekly.dto.*;
import com.biliweekly.service.DemoModeService;
import com.biliweekly.service.WatchSyncDemoService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/demo")
public class DemoController {

    private final DemoModeService demoModeService;
    private final WatchSyncDemoService watchSyncDemoService;

    public DemoController(DemoModeService demoModeService, WatchSyncDemoService watchSyncDemoService) {
        this.demoModeService = demoModeService;
        this.watchSyncDemoService = watchSyncDemoService;
    }

    @GetMapping("/settings")
    public ApiResponse<DemoSettingsDTO> getSettings() {
        return new ApiResponse<>(demoModeService.getSettings());
    }

    @PutMapping("/settings")
    public ApiResponse<DemoSettingsDTO> updateSettings(@RequestBody DemoSettingsDTO request) {
        return new ApiResponse<>(demoModeService.updateSettings(request));
    }

    @PostMapping("/watch-sync/run")
    public ApiResponse<WatchSyncBatchDTO> runWatchSync(@RequestBody WatchSyncRunRequest request) {
        return watchSyncDemoService.run(request);
    }

    @GetMapping("/watch-sync/batches")
    public ApiResponse<List<WatchSyncBatchDTO>> listWatchSyncBatches(@RequestParam(defaultValue = "0") int page,
                                                                     @RequestParam(defaultValue = "20") int size) {
        return watchSyncDemoService.listBatches(page, size);
    }
}
