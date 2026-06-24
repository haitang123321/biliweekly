package com.biliweekly.entity;

import jakarta.persistence.*;
import java.util.List;

@Entity
public class Video {

 @Id
 @GeneratedValue(strategy = GenerationType.IDENTITY)
 public Long id;

 public String bvid;
 public String title;
 public String author;
 public String cover;
 public Long playCount;
 public Long likeCount;

 @Column(columnDefinition = "TEXT")
 public String reason;

 @ElementCollection(fetch = FetchType.EAGER)
 @CollectionTable(name = "video_tags", joinColumns = @JoinColumn(name = "video_id"))
 @Column(name = "tag")
 public List<String> tags;

 @Column(name = "week_number")
 public Integer weekNumber;
 public String url;

 public Long ownerMid;
 public Integer duration;
 public String tname;
 public String tnamev2;
 public String pidNameV2;
 public Long pubdate;

 public Long getId() {
  return id;
 }

 public String getBvid() {
  return bvid;
 }

 public String getTitle() {
  return title;
 }

 public String getAuthor() {
  return author;
 }

 public String getCover() {
  return cover;
 }

 public Long getPlayCount() {
  return playCount;
 }

 public Long getLikeCount() {
  return likeCount;
 }

 public String getReason() {
  return reason;
 }

 public List<String> getTags() {
  return tags;
 }

 public Integer getWeekNumber() {
  return weekNumber;
 }

 public String getUrl() {
  return url;
 }

 public Long getOwnerMid() {
  return ownerMid;
 }

 public Integer getDuration() {
  return duration;
 }

 public String getTname() {
  return tname;
 }

 public String getTnamev2() {
  return tnamev2;
 }

 public String getPidNameV2() {
  return pidNameV2;
 }

 public Long getPubdate() {
  return pubdate;
 }

}
