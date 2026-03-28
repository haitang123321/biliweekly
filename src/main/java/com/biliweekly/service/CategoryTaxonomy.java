package com.biliweekly.service;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collection;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

public final class CategoryTaxonomy {

    private static final Map<String, List<String>> GROUP_TO_RAW = new LinkedHashMap<>();
    private static final Map<String, String> RAW_TO_GROUP = new LinkedHashMap<>();

    static {
        register("动物", "喵星人", "汪星人", "野生动物", "动物二创", "小宠异宠", "动物综合");
        register("番剧国创", "国产原创相关", "国产动画");
        register("电影", "影视剪辑", "影视杂谈", "影视整活", "电影");
        register("综艺", "综艺", "娱乐资讯");
        register("动画", "动漫杂谈", "动画");
        register("游戏", "单机游戏", "手机游戏", "网络游戏", "桌游棋牌", "电子竞技", "竞技体育");
        register("鬼畜", "鬼畜调教", "鬼畜剧场", "音MAD", "MAD·AMV", "GMV", "人力VOCALOID");
        register("音乐", "翻唱", "音乐综合", "原创音乐", "音乐现场", "音乐教学", "乐评盘点", "音乐粉丝饭拍");
        register("舞蹈", "街舞", "舞蹈综合", "国风舞蹈", "明星舞蹈", "宅舞", "颜值·网红舞");
        register("影视娱乐", "明星综合", "娱乐杂谈", "娱乐粉丝创作", "综艺", "影视整活", "娱乐资讯");
        register("知识", "社科·法律·心理", "科学科普", "计算机技术", "财经商业", "社会", "三农", "人文历史", "设计·创意");
        register("科技", "数码", "科工机械", "新能源车", "汽车知识科普");
        register("数码", "数码", "电子竞技");
        register("美食", "美食制作", "美食记录", "美食测评", "田园美食", "美食侦探", "社会·美食·旅行");
        register("汽车", "汽车生活", "汽车知识科普", "汽车", "改装玩车", "赛车", "摩托车", "购车攻略", "房车");
        register("时尚", "时尚潮流", "穿搭");
        register("美妆", "美妆护肤", "仿妆cos");
        register("体育运动", "足球", "篮球", "运动综合", "运动文化", "健身");
    }

    private CategoryTaxonomy() {
    }

    private static void register(String group, String... rawCategories) {
        GROUP_TO_RAW.put(group, Arrays.stream(rawCategories).distinct().toList());
        RAW_TO_GROUP.put(group, group);
        for (String rawCategory : rawCategories) {
            RAW_TO_GROUP.putIfAbsent(rawCategory, group);
        }
    }

    public static String toDisplayCategory(String rawCategory) {
        if (rawCategory == null || rawCategory.isBlank()) {
            return "";
        }

        return RAW_TO_GROUP.getOrDefault(rawCategory, rawCategory);
    }

    public static List<String> resolveRawCategories(String category) {
        if (category == null || category.isBlank()) {
            return List.of();
        }

        if (GROUP_TO_RAW.containsKey(category)) {
            return GROUP_TO_RAW.get(category);
        }

        return List.of(category);
    }

    public static List<String> listDisplayCategories(Collection<String> rawCategories) {
        Set<String> availableGroups = new LinkedHashSet<>();

        for (String rawCategory : rawCategories) {
            String displayCategory = toDisplayCategory(rawCategory == null ? "" : rawCategory.trim());
            if (!displayCategory.isEmpty()) {
                availableGroups.add(displayCategory);
            }
        }

        List<String> orderedGroups = new ArrayList<>();
        for (String configuredGroup : GROUP_TO_RAW.keySet()) {
            if (availableGroups.remove(configuredGroup)) {
                orderedGroups.add(configuredGroup);
            }
        }

        orderedGroups.addAll(availableGroups);
        return orderedGroups;
    }
}
