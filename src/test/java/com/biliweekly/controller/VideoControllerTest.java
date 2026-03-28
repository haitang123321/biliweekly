package com.biliweekly.controller;

import com.biliweekly.dto.ApiResponse;
import com.biliweekly.dto.VideoDTO;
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
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(VideoController.class)
class VideoControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private VideoService videoService;

    @Test
    void listReturnsUnifiedVideoContract() throws Exception {
        VideoDTO dto = new VideoDTO();
        dto.id = 1L;
        dto.title = "Demo";
        dto.thumbnail = "cover.jpg";
        dto.watched = true;

        when(videoService.listVideos(eq("知识"), eq(3), eq(true), eq(false), eq(0), eq(10)))
                .thenReturn(new ApiResponse<>(List.of(dto), 1));

        mockMvc.perform(get("/api/videos")
                        .param("category", "知识")
                        .param("weekId", "3")
                        .param("watched", "true")
                        .param("notInterested", "false")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("success"))
                .andExpect(jsonPath("$.data[0].title").value("Demo"))
                .andExpect(jsonPath("$.data[0].thumbnail").value("cover.jpg"))
                .andExpect(jsonPath("$.data[0].watched").value(true));

        verify(videoService).listVideos("知识", 3, true, false, 0, 10);
    }
}
