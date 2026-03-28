# 一、整体技术架构（推荐）

### 后端

- **✅Spring Boot**
- **Spring Data JPA**
- **MySQL**
- **✅Redis**（缓存）

### 爬虫

- Java 爬虫（推荐）
    - **OkHttp**
    - **Jsoup**

或者简单点：

- ✅Python 爬虫 → 调 Java API 采用这个办法

---

### 前端

推荐：

- **Vue.js**
- **Vite**
- **Element Plus**

原因：

- 写后台系统非常快
- 表格+筛选组件成熟
- UI搭起来很快

---

# 二、系统模块设计

整个系统可以拆成 **6个模块**。

```
系统
├── 爬虫模块
├── 视频数据模块
├── 分类模块
├── 用户标记模块
├── 筛选搜索模块
└── 统计模块
```

---

# 三、核心功能模块

## 1 爬虫模块

任务：

抓取每一期视频。

数据来源接口：

```
https://api.bilibili.com/x/web-interface/popular/series/one?number=363
```

流程：

```
循环1~363
   ↓
请求API
   ↓
解析JSON
   ↓
存数据库
```

抓取字段

```
BV号
标题
UP主
播放量
点赞
‼️标签 补充：字段名称为 "tname": "搞笑", "tnamev2": "UP主小综艺","pid_name_v2": "小剧场",这些字段
封面
简介
‼️热门评论 补充：字段为"rcmd_reason": "完美收官"
发布时间
期数
```

---

# 四、数据库设计

## 表1：weekly（期数）

```
id
number
subject
publish_date
‼️每期的主题，在subject字段 "subject": "下一个是谁第六季收官",
```

---

## 表2：video（视频）

```
id
bvid
title
author
cover
play_count
like_count
‼️reason
tags
week_number
url
‼️需要一个视频进度条需求，可以延后增加需求
```

---

## ‼️表3：video_category（分类）一个视频有两三个标签，筛选会不会有难度

```
id
video_id
category
```

‼️分类：抓取字段参考爬虫模块

```
学习
歌曲
舞蹈
搞笑
政治
游戏
生活
旅游
其他
```

---

## 表4：user_mark（用户标记）

```
id
video_id
watched
not_interested
‼️需要增加笔记字段，方便我回顾
‼️增加一个收藏标识，需要设计一个表吗？
```

---

# 五、前端页面设计

建议做 **4个主要页面**。

---

## 1 首页（所有视频）

功能：

- 视频列表
- 封面
- 标题
- 标签
- 分类
- 热门评论
- 已看状态

筛选：

```
期数
分类
是否已看
是否不感兴趣
```

---

## 2 分类页面

比如：

```
学习
游戏
搞笑
歌曲
```

展示：

```
该分类所有视频
```

---

## 3 每周页面

```
‼️第363期（可以多选期数）
```

显示：

```
这一期全部视频
```

---

## 4 统计页面（很有意思）

例如：

统计：

```
视频数量
分类占比
UP主出现次数
```

图表：

- 分类比例
- 每周视频数量
- 最常见UP主

推荐图表库：

- **Apache ECharts**

---

# 六、筛选功能设计

筛选条件：

```
期数
分类
是否已看
是否不感兴趣
UP主
关键词
```

例如：

```
学习 + 未看
```

SQL：

```
SELECT *
FROM video
WHERE category='学习'
AND watched=false
```

---

# 七、自动分类（关键功能）

因为视频标签很多。

可以做 **关键词规则分类**：

例如：

```
AI → 学习
教程 → 学习
翻唱 → 歌曲
舞蹈 → 舞蹈
鬼畜 → 搞笑
```

实现：

```
tag.contains("AI")
tag.contains("教程")
```

自动归类。

---

# 八、爬虫运行方式

可以做成 **定时任务**：

用

- **Spring Scheduler**

例如：

```
‼️每周检查是否有新一期（每周必看，所以是每周才有的）
```

‼️同时做一个入口，我粘贴https://api.bilibili.com/x/web-interface/popular/series/one?number=363抓取下来的josn文件来新增数据

---

# ‼️九、额外可以做的高级功能（全部要做）

### 1 AI自动分类

用

- **OpenAI API**

根据：

```
标题
标签
简介
```

自动判断分类。

要做一个，不过使用spring AI，方便我修改模型什么的

---

### 2 视频笔记

每个视频可以写笔记：

```
id
video_id
note
```

变成：

**B站学习库**。

---

### 3 收藏功能

```
favorite
```

收藏有价值视频。

---

### 4 浏览进度

例如：

```
看了一半
```

---

# 十、最终项目结构（Java）

建议：

```
bilibili-weekly-system

├── crawler
│    └── BiliWeeklyCrawler.java  -- 爬虫任务
│
├── backend
│    ├── controller              -- 控制器，处理前端请求
│    ├── service                 -- 业务逻辑
│    ├── mapper                  -- 数据库接口
│    └── entity                  -- 数据库实体
│
├── scheduler
│    └── WeeklyDataScheduler.java -- 定时任务
│
├── frontend
│    ├── components              -- 前端组件
│    ├── pages                   -- 页面
│    └── store                   -- Vuex 状态管理
│
└── database                     -- 数据库相关
```

---

# 十一、一个很重要的优化

363期 × 每期20视频 ≈ **7000视频**

其实不多。

所以你可以：

```
全部缓存
```

用：

- **Redis**

页面会非常快。