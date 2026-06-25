package com.biliweekly.dto;

import java.util.List;

public class VideoDTO {
    public Long id;
    public String bvid;
    public String title;
    public String thumbnail;
    public Long views;
    public Long likes;
    public String upMaster;
    public String category;
    public Integer weekId;
    public List<String> tags;
    public List<CommentDTO> comments;
    public String remdReason;
    public String url;
    public Integer duration;
    public List<String> categories;
    public Boolean watched;
    public Boolean notInterested;
    public String note;
    public Long publishedAt;
    public String primaryGroup;
    public String secondaryCategory;
    public String watchState;
    public String interestState;
    public String watchSource;
    public Double interestScore;
    public Integer clickCount;
    public Boolean favorite;
}
