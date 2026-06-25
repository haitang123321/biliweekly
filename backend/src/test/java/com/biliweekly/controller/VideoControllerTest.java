package com.biliweekly.controller;

import com.biliweekly.dto.ApiResponse;
import com.biliweekly.dto.VideoDTO;
import com.biliweekly.dto.WeeklyImportResponse;
import com.biliweekly.service.WeeklyImportTaskService;
import com.biliweekly.service.VideoService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(VideoController.class)
class VideoControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private VideoService videoService;

    @MockBean
    private WeeklyImportTaskService weeklyImportTaskService;

    @Test
    void listReturnsUnifiedVideoContract() throws Exception {
        VideoDTO dto = new VideoDTO();
        dto.id = 1L;
        dto.title = "Demo";
        dto.thumbnail = "cover.jpg";
        dto.watched = true;

        when(videoService.listVideos(eq("知识"), eq(3), eq(false), eq(false), eq((String) null), eq((String) null), eq("sql_like"), eq(0), eq(10)))
                .thenReturn(new ApiResponse<>(List.of(dto), 1));

        mockMvc.perform(get("/api/videos")
                        .param("category", "知识")
                        .param("weekId", "3")
                        .param("watched", "false")
                        .param("notInterested", "false")
                        .param("size", "10")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("success"))
                .andExpect(jsonPath("$.data[0].title").value("Demo"))
                .andExpect(jsonPath("$.data[0].thumbnail").value("cover.jpg"))
                .andExpect(jsonPath("$.data[0].watched").value(true));

        verify(videoService).listVideos("知识", 3, false, false, null, null, "sql_like", 0, 10);
    }

    @Test
    void listNormalizesCategorySentinelBeforeDelegating() throws Exception {
        when(videoService.listVideos(eq(null), eq(3), eq(null), eq(null), eq((String) null), eq((String) null), eq("sql_like"), eq(0), eq(10)))
                .thenReturn(new ApiResponse<>(List.of(), 0));

        mockMvc.perform(get("/api/videos")
                        .param("category", "全部分区")
                        .param("weekId", "3")
                        .param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("success"))
                .andExpect(jsonPath("$.total").value(0));

        verify(videoService).listVideos(null, 3, null, null, null, null, "sql_like", 0, 10);
    }

    @Test
    void importWeeklyDelegatesToService() throws Exception {
        WeeklyImportResponse response = new WeeklyImportResponse();
        response.total = 2;
        response.imported = 1;
        response.updated = 1;

        when(videoService.importWeekly(org.mockito.ArgumentMatchers.any()))
                .thenReturn(new ApiResponse<>(response));

        mockMvc.perform(post("/api/videos/import-weekly")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "rawText": "{\\"code\\":0,\\"data\\":{\\"config\\":{\\"number\\":364},\\"list\\":[]}}"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("success"))
                .andExpect(jsonPath("$.data.total").value(2))
                .andExpect(jsonPath("$.data.imported").value(1))
                .andExpect(jsonPath("$.data.updated").value(1));
    }

    @Test
    void clickThroughDelegatesToService() throws Exception {
        when(videoService.recordVideoClick(7L))
                .thenReturn(new ApiResponse<>("success", "兴趣点击已记录"));

        mockMvc.perform(post("/api/videos/7/click-through"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("success"))
                .andExpect(jsonPath("$.message").value("兴趣点击已记录"));

        verify(videoService).recordVideoClick(7L);
    }
}
