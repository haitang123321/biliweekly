package com.biliweekly.service;

import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class BiliWeeklyFetchService {

    private final RestClient restClient;

    public BiliWeeklyFetchService(RestClient.Builder restClientBuilder) {
        this.restClient = restClientBuilder
                .defaultHeader(HttpHeaders.USER_AGENT, "Mozilla/5.0 BiliWeeklyImporter/1.0")
                .defaultHeader(HttpHeaders.REFERER, "https://www.bilibili.com/")
                .build();
    }

    public String fetch(String url) {
        return restClient.get()
                .uri(url)
                .retrieve()
                .body(String.class);
    }
}
