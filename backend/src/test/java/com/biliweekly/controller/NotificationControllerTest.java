package com.biliweekly.controller;

import com.biliweekly.dto.ApiResponse;
import com.biliweekly.dto.NotificationDTO;
import com.biliweekly.dto.NotificationUnreadDTO;
import com.biliweekly.service.NotificationService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(NotificationController.class)
class NotificationControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private NotificationService notificationService;

    @Test
    void listReturnsEmptyContract() throws Exception {
        when(notificationService.list(0, 20)).thenReturn(new ApiResponse<>(List.<NotificationDTO>of(), 0));

        mockMvc.perform(get("/api/notifications")
                        .param("page", "0")
                        .param("size", "20"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("success"))
                .andExpect(jsonPath("$.data").isArray())
                .andExpect(jsonPath("$.data").isEmpty())
                .andExpect(jsonPath("$.total").value(0));
    }

    @Test
    void unreadCountReturnsContract() throws Exception {
        when(notificationService.unreadCount()).thenReturn(new ApiResponse<>(new NotificationUnreadDTO(0)));

        mockMvc.perform(get("/api/notifications/unread-count"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("success"))
                .andExpect(jsonPath("$.data.unreadCount").value(0));
    }

    @Test
    void markReadDelegatesToService() throws Exception {
        when(notificationService.markRead(12L)).thenReturn(new ApiResponse<>("success", "通知已读"));

        mockMvc.perform(put("/api/notifications/12/read"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("success"));

        verify(notificationService).markRead(12L);
    }

    @Test
    void markAllReadDelegatesToService() throws Exception {
        when(notificationService.markAllRead()).thenReturn(new ApiResponse<>("success", "全部通知已读"));

        mockMvc.perform(put("/api/notifications/read-all"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("success"));

        verify(notificationService).markAllRead();
    }
}
