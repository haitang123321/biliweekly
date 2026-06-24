# 分类 Demo 说明

## 原始分类分布

当前数据仍然保留三层原始来源，供后续继续调规则：

- `video.pid_name_v2`
- `video.tnamev2`
- `video.tname`

前台默认不再直接暴露原始分类，而是通过 `video_category_snapshot.primary_group` 展示归一化一级分组。统计页保留“原始分类明细”区块，方便对照。

## 一级分组

首版内置分组：

- 动画
- 游戏
- 影视
- 音乐
- 知识
- 科技
- 生活
- 美食
- 鬼畜
- 时尚
- 娱乐
- 运动
- 汽车
- 动物圈
- 综合其他

## 映射规则

规则落在 `category_mapping_rule`，按 `priority` 升序命中，支持以下来源字段：

- `pid_name_v2`
- `tnamev2`
- `tname`

示例：

- `pid_name_v2=影视` -> `影视`
- `tnamev2=科学科普` -> `知识`
- `tname=美食制作` -> `美食`

## 回退策略

如果视频没有命中任何规则：

1. `secondary_label` 退回到 `pid_name_v2 -> tnamev2 -> tname`
2. `primary_group` 固定回退到 `综合其他`

这样可以保证：

- 前台永远有一级分组可展示
- 原始值不会丢，方便继续调规则
- 统计口径稳定，不会再因为细粒度分类爆炸而失控
