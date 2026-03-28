package com.biliweekly.config;

import com.github.benmanes.caffeine.cache.Caffeine;
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.cache.caffeine.CaffeineCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.concurrent.TimeUnit;

@Configuration
@EnableCaching
public class CacheConfig {

    @Bean
    public CacheManager cacheManager() {
        CaffeineCacheManager cacheManager = new CaffeineCacheManager();
        
        // 配置 videos 缓存：最大 100 条，过期时间 5 分钟
        cacheManager.registerCustomCache("videos", 
            Caffeine.newBuilder()
                .maximumSize(1000)
                .expireAfterWrite(5, TimeUnit.MINUTES)
                .build());
        
        // 配置 categories 缓存：最大 20 条，过期时间 10 分钟
        cacheManager.registerCustomCache("categories", 
            Caffeine.newBuilder()
                .maximumSize(200)
                .expireAfterWrite(10, TimeUnit.MINUTES)
                .build());
        
        // 配置 weeks 缓存：最大 20 条，过期时间 10 分钟
        cacheManager.registerCustomCache("weeks", 
            Caffeine.newBuilder()
                .maximumSize(200)
                .expireAfterWrite(10, TimeUnit.MINUTES)
                .build());
        
        return cacheManager;
    }
}
