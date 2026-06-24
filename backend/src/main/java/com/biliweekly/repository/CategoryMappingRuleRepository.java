package com.biliweekly.repository;

import com.biliweekly.entity.CategoryMappingRule;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CategoryMappingRuleRepository extends JpaRepository<CategoryMappingRule, Long> {
    List<CategoryMappingRule> findAllByEnabledTrueOrderByPriorityAscIdAsc();
}
