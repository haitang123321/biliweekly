package com.biliweekly.config;

import com.github.benmanes.caffeine.cache.Caffeine;
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.cache.caffeine.CaffeineCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.beans.factory.annotation.Value;

import java.util.concurrent.TimeUnit;

@Configuration
@EnableCaching
public class CacheConfig {

    @Bean
    public CacheManager cacheManager(@Value("${app.cache.mode:caffeine}") String cacheMode) {
        CaffeineCacheManager cacheManager = new CaffeineCacheManager();

        cacheManager.registerCustomCache("videos",
            Caffeine.newBuilder()
                .maximumSize(200)
                .expireAfterWrite(5, TimeUnit.MINUTES)
                .build());

        cacheManager.registerCustomCache("videosByWeek",
            Caffeine.newBuilder()
                .maximumSize(50)
                .expireAfterWrite(5, TimeUnit.MINUTES)
                .build());

        cacheManager.registerCustomCache("categories",
            Caffeine.newBuilder()
                .maximumSize(50)
                .expireAfterWrite(10, TimeUnit.MINUTES)
                .build());

        cacheManager.registerCustomCache("weeks",
            Caffeine.newBuilder()
                .maximumSize(50)
                .expireAfterWrite(10, TimeUnit.MINUTES)
                .build());

        cacheManager.registerCustomCache("categoryGroups",
            Caffeine.newBuilder()
                .maximumSize(20)
                .expireAfterWrite(30, TimeUnit.MINUTES)
                .build());

        cacheManager.registerCustomCache("categoryMappings",
            Caffeine.newBuilder()
                .maximumSize(20)
                .expireAfterWrite(30, TimeUnit.MINUTES)
                .build());

        cacheManager.registerCustomCache("analyticsOverview",
            Caffeine.newBuilder()
                .maximumSize(20)
                .expireAfterWrite(5, TimeUnit.MINUTES)
                .build());

        cacheManager.registerCustomCache("analyticsCategories",
            Caffeine.newBuilder()
                .maximumSize(20)
                .expireAfterWrite(5, TimeUnit.MINUTES)
                .build());

        cacheManager.registerCustomCache("analyticsWeeks",
            Caffeine.newBuilder()
                .maximumSize(20)
                .expireAfterWrite(5, TimeUnit.MINUTES)
                .build());

        cacheManager.registerCustomCache("analyticsAuthors",
            Caffeine.newBuilder()
                .maximumSize(20)
                .expireAfterWrite(5, TimeUnit.MINUTES)
                .build());

        cacheManager.registerCustomCache("notificationsUnread",
            Caffeine.newBuilder()
                .maximumSize(20)
                .expireAfterWrite(1, TimeUnit.MINUTES)
                .build());

        cacheManager.registerCustomCache("notificationsList",
            Caffeine.newBuilder()
                .maximumSize(50)
                .expireAfterWrite(1, TimeUnit.MINUTES)
                .build());

        if (!"caffeine".equalsIgnoreCase(cacheMode)) {
            // Demo keeps Caffeine active; the property is exposed so production can replace the CacheManager later.
        }

        return cacheManager;
    }
}
