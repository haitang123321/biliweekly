package com.biliweekly.dto;

import java.util.List;

public class VideoDTO {
    public Long id;
    public String bvid;
    public String title;
    public String author;
    public String cover;
    public Long playCount;
    public Long likeCount;
    public String reason;
    public List<String> tags;
    public Integer weekNumber;
    public String url;
    public List<CommentDTO> comments;
    public List<String> categories;
    public UserMarkDTO userMark;

    public Long ownerMid;
    public Integer duration;
    public String tname;
    public String tnamev2;
    public String pidNameV2;
    public Long pubdate;
}
