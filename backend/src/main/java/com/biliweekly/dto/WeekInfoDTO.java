package com.biliweekly.dto;

public class WeekInfoDTO {
    public String name;
    public String subject;
    public Integer number;
    
    public WeekInfoDTO(String name, String subject, Integer number) {
        this.name = name;
        this.subject = subject;
        this.number = number;
    }
}
