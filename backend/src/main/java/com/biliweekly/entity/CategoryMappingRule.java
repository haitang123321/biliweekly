package com.biliweekly.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "category_mapping_rule")
public class CategoryMappingRule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(name = "source_field", nullable = false, length = 64)
    public String sourceField;

    @Column(name = "source_value", nullable = false, length = 255)
    public String sourceValue;

    @Column(name = "group_code", nullable = false, length = 64)
    public String groupCode;

    @Column(nullable = false)
    public Integer priority;

    @Column(nullable = false)
    public Boolean enabled;
}
