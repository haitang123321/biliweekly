package com.biliweekly.dto;

import java.util.List;

public class ApiResponse<T> {
    public String status;
    public String message;
    public T data;
    public long total;

    public ApiResponse(String status, String message) {
        this.status = status;
        this.message = message;
    }

    public ApiResponse(T data, long total) {
        this.status = "success";
        this.message = "success";
        this.data = data;
        this.total = total;
    }

    public ApiResponse(T data) {
        this.status = "success";
        this.message = "success";
        this.data = data;
        this.total = data == null ? 0 : 1;
    }
}
