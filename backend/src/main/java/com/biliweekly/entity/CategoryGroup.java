package com.biliweekly.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "category_group")
public class CategoryGroup {

    @Id
    @Column(name = "code", length = 64)
    public String code;

    @Column(name = "label", nullable = false, length = 64)
    public String label;

    @Column(name = "sort_order")
    public Integer sortOrder;
}
