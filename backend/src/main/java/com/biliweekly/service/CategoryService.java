package com.biliweekly.service;

import com.biliweekly.entity.CategoryGroup;
import com.biliweekly.entity.CategoryMappingRule;
import com.biliweekly.entity.Video;
import com.biliweekly.entity.VideoCategorySnapshot;
import com.biliweekly.repository.CategoryGroupRepository;
import com.biliweekly.repository.CategoryMappingRuleRepository;
import com.biliweekly.repository.VideoCategorySnapshotRepository;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

@Service
public class CategoryService {

    private static final String OTHER_GROUP = "综合其他";

    private final CategoryGroupRepository categoryGroupRepository;
    private final CategoryMappingRuleRepository categoryMappingRuleRepository;
    private final VideoCategorySnapshotRepository snapshotRepository;

    public CategoryService(CategoryGroupRepository categoryGroupRepository,
                           CategoryMappingRuleRepository categoryMappingRuleRepository,
                           VideoCategorySnapshotRepository snapshotRepository) {
        this.categoryGroupRepository = categoryGroupRepository;
        this.categoryMappingRuleRepository = categoryMappingRuleRepository;
        this.snapshotRepository = snapshotRepository;
    }

    @CacheEvict(value = {"categoryGroups", "categoryMappings", "categories", "analyticsCategories"}, allEntries = true)
    public void ensureDefaults() {
        if (categoryGroupRepository.count() == 0) {
            List<String> groups = List.of("动画", "游戏", "影视", "音乐", "知识", "科技", "生活", "美食", "鬼畜", "时尚", "娱乐", "运动", "汽车", "动物圈", OTHER_GROUP);
            for (int i = 0; i < groups.size(); i += 1) {
                CategoryGroup group = new CategoryGroup();
                group.code = groups.get(i);
                group.label = groups.get(i);
                group.sortOrder = i + 1;
                categoryGroupRepository.save(group);
            }
        }

        if (categoryMappingRuleRepository.count() == 0) {
            seedRules();
        }
    }

    @Cacheable(value = "categoryGroups", key = "'all'")
    public List<String> getCategoryGroups() {
        ensureDefaults();
        return categoryGroupRepository.findAll().stream()
                .sorted((left, right) -> Integer.compare(
                        Optional.ofNullable(left.sortOrder).orElse(Integer.MAX_VALUE),
                        Optional.ofNullable(right.sortOrder).orElse(Integer.MAX_VALUE)))
                .map(group -> group.label)
                .toList();
    }

    @Cacheable(value = "categoryMappings", key = "'rules'")
    public List<CategoryMappingRule> getRules() {
        ensureDefaults();
        return categoryMappingRuleRepository.findAllByEnabledTrueOrderByPriorityAscIdAsc();
    }

    public VideoCategorySnapshot refreshSnapshot(Video video) {
        ensureDefaults();
        CategoryMatch match = resolveMatch(video);
        VideoCategorySnapshot snapshot = snapshotRepository.findByVideoId(video.id).orElseGet(VideoCategorySnapshot::new);
        snapshot.videoId = video.id;
        snapshot.primaryGroup = match.primaryGroup;
        snapshot.secondaryLabel = match.secondaryLabel;
        snapshot.ruleId = match.ruleId;
        return snapshotRepository.save(snapshot);
    }

    public String resolvePrimaryGroup(Video video) {
        return resolveMatch(video).primaryGroup;
    }

    public String resolveSecondaryLabel(Video video) {
        return resolveMatch(video).secondaryLabel;
    }

    private CategoryMatch resolveMatch(Video video) {
        String secondary = firstNonBlank(video.pidNameV2, video.tnamev2, video.tname, OTHER_GROUP);

        for (CategoryMappingRule rule : getRules()) {
            String sourceValue = switch (rule.sourceField) {
                case "pid_name_v2" -> video.pidNameV2;
                case "tnamev2" -> video.tnamev2;
                case "tname" -> video.tname;
                default -> null;
            };
            if (sourceValue != null && sourceValue.trim().equalsIgnoreCase(rule.sourceValue.trim())) {
                return new CategoryMatch(rule.groupCode, secondary, rule.id);
            }
        }

        return new CategoryMatch(OTHER_GROUP, secondary, null);
    }

    private void seedRules() {
        Map<String, List<String>> rules = new LinkedHashMap<>();
        rules.put("动画", List.of("动画", "二次元", "MAD·AMV", "MMD·3D", "动漫剪辑", "同人动画", "动画配音"));
        rules.put("游戏", List.of("游戏", "单机游戏", "电子竞技", "手机游戏", "网络游戏", "桌游棋牌"));
        rules.put("影视", List.of("影视", "影视剪辑", "影视解读", "影视综合", "预告·资讯", "短剧短片", "小剧场"));
        rules.put("音乐", List.of("音乐", "原创音乐", "MV", "音乐现场", "演奏"));
        rules.put("知识", List.of("知识", "人文历史", "校园学习", "科学科普"));
        rules.put("科技", List.of("科技", "软件应用", "数码", "计算机技术"));
        rules.put("生活", List.of("生活", "日常", "搞笑", "手工", "出行"));
        rules.put("美食", List.of("美食", "美食制作", "美食综合", "美食记录"));
        rules.put("鬼畜", List.of("鬼畜", "鬼畜剧场", "鬼畜综合"));
        rules.put("时尚", List.of("时尚", "美妆护肤", "穿搭"));
        rules.put("娱乐", List.of("娱乐", "娱乐杂谈", "娱乐综艺正片", "综艺", "明星综合"));
        rules.put("运动", List.of("运动", "健身", "体育"));
        rules.put("汽车", List.of("汽车"));
        rules.put("动物圈", List.of("动物圈", "喵星人", "汪星人", "野生动物"));

        int priority = 1;
        for (Map.Entry<String, List<String>> entry : rules.entrySet()) {
            for (String value : entry.getValue()) {
                saveRule("pid_name_v2", value, entry.getKey(), priority);
                saveRule("tnamev2", value, entry.getKey(), priority + 100);
                saveRule("tname", value, entry.getKey(), priority + 200);
                priority += 1;
            }
        }
    }

    private void saveRule(String sourceField, String sourceValue, String groupCode, int priority) {
        CategoryMappingRule rule = new CategoryMappingRule();
        rule.sourceField = sourceField;
        rule.sourceValue = sourceValue;
        rule.groupCode = groupCode;
        rule.priority = priority;
        rule.enabled = true;
        categoryMappingRuleRepository.save(rule);
    }

    private String firstNonBlank(String... values) {
        for (String value : values) {
            if (value != null && !value.isBlank()) {
                return value.trim();
            }
        }
        return OTHER_GROUP;
    }

    private record CategoryMatch(String primaryGroup, String secondaryLabel, Long ruleId) {
    }
}
