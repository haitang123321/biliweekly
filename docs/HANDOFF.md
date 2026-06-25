# BiliWeekly 项目交接说明

## 1. 项目定位

这个工作区的主线是一个“B 站每周必看”浏览与管理系统，分成两个独立子项目：

- `backend`
  Spring Boot 3.2 + JPA + MySQL 的 API 服务，负责视频列表、分类/期数、用户标记、周刊导入。
- `nocode`
  React 18 + Vite 前端，负责首页筛选流、按周浏览、按分类浏览、统计页和手动导入面板。

根目录的 `docker-compose.yml`、`sql/`、`docs/`、`scripts/` 是这两个主线项目的公共配套。

不属于当前主线的内容：

- `bili_paper`
  独立 Vite 小项目，和当前前后端主链路没有直接耦合。
- 根目录 `bili.html`、`wl.html`、`msy.html`、`douban.json`
  更像历史静态文件/素材，不参与当前 Docker 部署和主应用运行。
- `nocode/server/`
  本地 mock API，开发早期残留；当前生产主线使用 `backend`，不是这个 Node 服务。

## 2. 仓库边界

`backend` 和 `nocode` 各自是独立 git 仓库，不是标准 submodule。根仓 `git status` 会显示：

- `m backend`
- `m nocode`

这意味着交接时要按三层理解：

1. 根目录工作区
2. `backend` 子仓
3. `nocode` 子仓

当前两个子仓都在 `master` 分支。

## 3. 运行方式

### 本地开发

后端：

```bash
cd backend
cp src/main/resources/application-local.yml.example src/main/resources/application-local.yml
SPRING_PROFILES_ACTIVE=local JAVA_HOME=/Library/Java/JavaVirtualMachines/jdk-17.jdk/Contents/Home mvn spring-boot:run
```

或者：

```bash
cd backend
JAVA_HOME=/Library/Java/JavaVirtualMachines/jdk-17.jdk/Contents/Home mvn spring-boot:run -Dspring-boot.run.profiles=local
```

如果本地还要看 Swagger / Knife4j：

```bash
cd backend
JAVA_HOME=/Library/Java/JavaVirtualMachines/jdk-17.jdk/Contents/Home mvn -Pdocs spring-boot:run -Dspring-boot.run.profiles=local,docs
```

前端：

```bash
cd nocode
npm install
npm run dev
```

默认前端开发代理：

- Vite 代理 `/api -> http://localhost:8085`
- 前端路由使用 `HashRouter`

数据库初始化：

```bash
mysql -u root -p < sql/init-bili-weekly.sql
```

本地 profile 约定：

- `application.yml`
  公共基础配置，可入库，不保存数据库密码。
- `application-local.yml`
  本地私密配置，不入库，用于开发机数据库连接。
- `application-local.yml.example`
  本地模板文件。
- `application-prod.yml`
  生产行为配置；生产数据库凭据仍从外部环境变量注入。
- Swagger / Knife4j 依赖本身仍挂在 Maven `docs` profile，单独激活 `local` profile 不会自动引入文档依赖；要看文档需使用 `local,docs`。

### Docker 部署

根目录使用：

```bash
cp .env.example .env
docker compose up -d --build
```

实际容器关系：

- `frontend`
  Nginx 托管前端静态资源，并把 `/api` 反代到 `backend:8085`
- `backend`
  Spring Boot API
- `mysql`
  主数据库
- `rabbitmq`
  保留，但默认不是必须依赖

关键行为：

- 前端端口默认绑定 `127.0.0.1:8888`
- `frontend` 容器启用了 Basic Auth
- `backend` 生产默认关闭 SQL 日志和 OpenAPI 文档
- `backend` 默认导入模式是 `local`，不要求 RabbitMQ 可用

## 4. 前端主线

前端入口：

- [App.jsx](/Users/macbookair/Downloads/front/2/nocode/src/App.jsx)

路由：

- `/` 首页筛选流
- `#/statistics` 统计页
- `#/week/:weekId` 周页
- `#/category/:categoryName` 分类页

核心数据访问层：

- [videoApi.js](/Users/macbookair/Downloads/front/2/nocode/src/features/videos/videoApi.js)
- [videoMappers.js](/Users/macbookair/Downloads/front/2/nocode/src/features/videos/videoMappers.js)
- [apiClient.js](/Users/macbookair/Downloads/front/2/nocode/src/lib/apiClient.js)

页面职责：

- [Index.jsx](/Users/macbookair/Downloads/front/2/nocode/src/pages/Index.jsx)
  首页，支持筛选、分页、状态更新、手动导入。
- [WeeklyPage.jsx](/Users/macbookair/Downloads/front/2/nocode/src/pages/WeeklyPage.jsx)
  拉取单期全部视频，支持上下期切换。
- [CategoryPage.jsx](/Users/macbookair/Downloads/front/2/nocode/src/pages/CategoryPage.jsx)
  拉取某分类分页列表。
- [StatisticsPage.jsx](/Users/macbookair/Downloads/front/2/nocode/src/pages/StatisticsPage.jsx)
  一次性抓全量视频做图表统计。

导入 UI：

- [WeeklyImportPanel.jsx](/Users/macbookair/Downloads/front/2/nocode/src/components/WeeklyImportPanel.jsx)
  前端只负责粘贴 JSON、预校验、调用 `/api/videos/import-weekly`。

几个实现要点：

- API 统一期待 `{ status, data, total, message }` 这种响应壳。
- `apiClient` 会自动从 `localStorage` 取 `token` 填 `Authorization` 头，但后端目前没有真正实现鉴权。
- 首页和分类/周页都依赖 React Query，视频状态更新后通过 `invalidateQueries` 刷缓存。
- 使用 `HashRouter`，这和子路径部署 `PUBLIC_PATH=/weekly` 是配套的。

## 5. 后端主线

后端入口：

- [BiliWeeklyApplication.java](/Users/macbookair/Downloads/front/2/backend/src/main/java/com/biliweekly/BiliWeeklyApplication.java)

主要控制器：

- [VideoController.java](/Users/macbookair/Downloads/front/2/backend/src/main/java/com/biliweekly/controller/VideoController.java)
  当前真正主线控制器。
- [UserMarkController.java](/Users/macbookair/Downloads/front/2/backend/src/main/java/com/biliweekly/controller/UserMarkController.java)
  半成品接口，不应当视为稳定主线。

核心业务服务：

- [VideoService.java](/Users/macbookair/Downloads/front/2/backend/src/main/java/com/biliweekly/service/VideoService.java)
  全项目核心业务，负责：
  - 视频筛选
  - 视频详情 DTO 映射
  - 用户标记更新
  - 分类/期数选项
  - 周刊 JSON 入库

导入链路：

- [WeeklyImportScheduler.java](/Users/macbookair/Downloads/front/2/backend/src/main/java/com/biliweekly/service/WeeklyImportScheduler.java)
  每周五 8 点定时抓下一期，也可手动调用内部方法入队。
- [BiliWeeklyFetchService.java](/Users/macbookair/Downloads/front/2/backend/src/main/java/com/biliweekly/service/BiliWeeklyFetchService.java)
  直接请求 B 站接口。
- [WeeklyImportTaskService.java](/Users/macbookair/Downloads/front/2/backend/src/main/java/com/biliweekly/service/WeeklyImportTaskService.java)
  维护导入任务状态。
- [WeeklyImportProcessor.java](/Users/macbookair/Downloads/front/2/backend/src/main/java/com/biliweekly/service/WeeklyImportProcessor.java)
  真正执行入库。
- [LocalWeeklyImportDispatcher.java](/Users/macbookair/Downloads/front/2/backend/src/main/java/com/biliweekly/service/LocalWeeklyImportDispatcher.java)
  默认模式，单线程本地异步导入。
- [RabbitWeeklyImportDispatcher.java](/Users/macbookair/Downloads/front/2/backend/src/main/java/com/biliweekly/service/RabbitWeeklyImportDispatcher.java)
  `bili.weekly.import.mode=rabbit` 时启用。
- [RabbitMqConfig.java](/Users/macbookair/Downloads/front/2/backend/src/main/java/com/biliweekly/config/RabbitMqConfig.java)
  仅在 Rabbit 模式下注入。

当前配置文件：

- [application.yml](/Users/macbookair/Downloads/front/2/backend/src/main/resources/application.yml)
- [application-local.yml.example](/Users/macbookair/Downloads/front/biliweekly/backend/src/main/resources/application-local.yml.example)
- [application-prod.yml](/Users/macbookair/Downloads/front/biliweekly/backend/src/main/resources/application-prod.yml)
- [application-docs.yml](/Users/macbookair/Downloads/front/2/backend/src/main/resources/application-docs.yml)

最近已经完成的后端精简：

- 默认 fat jar 不再包含 Knife4j / Springdoc UI
- 文档能力改成 Maven `docs` profile
- `spring-boot-devtools` 改到 `dev` profile
- 增加了 Tomcat、Hikari、JVM、Caffeine 缓存上限
- 默认导入模式改成 `local`

## 6. 数据模型

初始化 SQL：

- [init-bili-weekly.sql](/Users/macbookair/Downloads/front/2/sql/init-bili-weekly.sql)

主表：

- `weekly`
- `video`
- `video_tags`
- `video_category`
- `user_mark`
- `user_favorites`

JPA 实体额外还有：

- `weekly_import_task`

这里有一个重要风险：

- `WeeklyImportTask` 实体已经存在，但 `sql/init-bili-weekly.sql` 里没有显式建 `weekly_import_task` 表。
- 当前依赖 `spring.jpa.hibernate.ddl-auto=update` 让 Hibernate 启动时自动补表。
- 如果未来关闭 `ddl-auto=update`，或者希望纯 SQL 可复现部署，需要把这个表补回初始化脚本。

## 7. API 数据合同

前端真正依赖的后端接口：

- `GET /api/videos`
- `GET /api/videos/{id}`
- `PUT /api/videos/mark/{videoId}`
- `GET /api/videos/week/{weekNumber}`
- `POST /api/videos/import-weekly`
- `GET /api/videos/import-tasks`
- `DELETE /api/videos/{id}`
- `GET /api/videos/categories`
- `GET /api/videos/weeks`

前端实际使用的数据字段以 `VideoDTO` 为准，关键字段包括：

- `thumbnail`
- `views`
- `likes`
- `upMaster`
- `category`
- `categories`
- `weekId`
- `watched`
- `notInterested`
- `note`
- `publishedAt`

不要直接按数据库字段名改前端，前端吃的是 DTO 映射后的字段。

## 8. 测试与构建

后端：

```bash
cd backend
JAVA_HOME=/Library/Java/JavaVirtualMachines/jdk-17.jdk/Contents/Home mvn test
JAVA_HOME=/Library/Java/JavaVirtualMachines/jdk-17.jdk/Contents/Home mvn clean package
```

前端：

```bash
cd nocode
npm run lint
npm run test
npm run build
```

说明：

- 本机默认 `mvn` 可能不是 JDK 17，所以需要显式带 `JAVA_HOME`。
- 前端 `nocode/server` 不是主线构建依赖。

## 9. 当前工作区状态

当前是“可运行，但未完全整理提交”的状态。

### backend 子仓

存在未提交改动，主要是最近做的服务精简和导入链路重构：

- Docker/JVM 内存限制
- docs/dev Maven profile
- local/rabbit 双导入模式
- 导入任务实体和测试

另外 `target/` 下有编译产物变更痕迹，交接时不要把它误判成业务代码修改。

### nocode 子仓

存在未提交改动，但改动范围较小，主要集中在测试文件：

- `src/components/FilterBar.test.jsx`
- `src/features/videos/videoMappers.test.js`
- `Dockerfile`

### 根仓

根仓主要变动来自：

- `docker-compose.yml`
- 文档与脚本配套

## 10. 已知问题与风险

1. `weekly_import_task` 表未写入初始化 SQL，只靠 Hibernate 自动建表。
2. `UserMarkController` 不是完整实现，`favorites` 甚至没有真正持久化，接手时不要围绕它扩展主功能。
3. `apiClient` 里有 token 注入逻辑，但后端没有鉴权体系，属于“前端预埋，后端未落地”状态。
4. `HashRouter`、`PUBLIC_PATH=/weekly`、Nginx `try_files`、Basic Auth 是当前部署假设的一整套组合，改路由模式时要一起评估。
5. `nocode/server/` 与真实后端长期并存，容易让接手者误判。
6. `backend` / `nocode` 是嵌套 git 仓库，不是常规 monorepo；提交流程必须分仓处理。

## 11. 建议接手顺序

1. 先把主线限定在 `backend + nocode + docker-compose + sql + docs + scripts`。
2. 先看 [README.md](/Users/macbookair/Downloads/front/2/README.md) 和本文档，再看前后端入口文件。
3. 接着过一遍 `VideoController -> VideoService -> DTO/Repository -> nocode/videoApi -> 页面` 这条主链路。
4. 如果接手的是部署或导入问题，再单独看导入链路和 SQL 初始化脚本。
5. 真要推进多人/鉴权能力，再看 [auth-roadmap.md](/Users/macbookair/Downloads/front/2/docs/auth-roadmap.md)。

## 12. 最值得先补的文档/代码项

如果下一位 AI 要先做收口，我建议优先级如下：

1. 把 `weekly_import_task` 建表 SQL 补进 `sql/init-bili-weekly.sql`
2. 提交并清理 `backend` / `nocode` 当前未提交改动
3. 在 README 明确标注 `nocode/server` 和 `bili_paper` 不是主线
4. 决定是否保留 `UserMarkController`，要么补全，要么降级为内部遗留接口
5. 如果准备做真实用户体系，按 `docs/auth-roadmap.md` 落地，不要继续依赖伪 token
