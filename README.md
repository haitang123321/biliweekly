# BiliWeekly Workspace

这个工作区包含两个独立项目：

- `nocode`
  React + Vite 前端，负责视频筛选、浏览和统计页。
- `backend`
  Spring Boot API，负责视频列表、分类/期数选项和用户标记状态。

交接文档见 [docs/HANDOFF.md](/Users/macbookair/Downloads/front/2/docs/HANDOFF.md)。

## Docker 部署

根目录已经提供：

- `docker-compose.yml`
- `.env.example`
- `nocode/Dockerfile`
- `backend/Dockerfile`

部署步骤：

1. 复制环境变量文件：

```bash
cp .env.example .env
```

2. 修改 `.env`，至少把 `MYSQL_ROOT_PASSWORD` 改成你自己的强密码。
   同时把 `BASIC_AUTH_USER` 和 `BASIC_AUTH_PASSWORD` 改成你自己的站点访问账号密码。
   如果你要挂在子路径下，保持 `PUBLIC_PATH=/weekly`。

3. 构建并启动：

```bash
docker compose up -d --build
```

4. 如果直接暴露容器端口，访问 `http://你的服务器IP:8888`。
   如果你前面还有宿主机 Nginx，推荐通过域名子路径 `https://你的域名/weekly/` 访问。

说明：

- 对外只暴露前端端口，`mysql` 和 `backend` 不直接暴露到公网。
- 默认把前端只绑定在宿主机 `127.0.0.1:8888`，用于给宿主机 Nginx 反向代理，不直接暴露公网。
- 整个网站和 `/api` 都启用了基础密码保护，访问时会先弹出账号密码框。
- 前端生产环境固定通过 `/api` 访问后端，不再使用本地开发的 `localhost:8085`。
- 前端生产构建默认使用 `PUBLIC_PATH=/weekly`，静态资源会从 `/weekly/assets/...` 加载。
- 数据库初始化会自动执行 `sql/init-bili-weekly.sql`。
- 如果你还要导入历史数据，可以在容器启动后手动执行 `sql/import-data.sql`。
- 生产容器里默认关闭了 SQL 日志和 Swagger/Knife4j 文档。

宿主机 Nginx 示例：

```nginx
server {
    listen 80;
    server_name 87728469.xyz www.87728469.xyz;

    location = /weekly {
        return 301 /weekly/;
    }

    location /weekly/ {
        proxy_pass http://127.0.0.1:8888/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:8888/api/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

常用命令：

```bash
docker compose logs -f
docker compose ps
docker compose down
```

## 启动顺序

1. 启动 MySQL，并执行 `sql/init-bili-weekly.sql` 初始化 `bili_weekly` 数据库。
2. 在 `backend` 目录运行 `mvn spring-boot:run`。
3. 在 `nocode` 目录运行 `npm install` 和 `npm run dev`。

MySQL 初始化示例：

```bash
mysql -u root -p < sql/init-bili-weekly.sql
```

批量导入周刊 JSON：

```bash
node scripts/import-weekly-json.mjs ./你的-json-目录 --output ./sql/import-data.sql
mysql -u root -p bili_weekly < sql/import-data.sql
```

说明：

- 支持单个 JSON 文件或目录递归扫描。
- 输入 JSON 需要符合 B 站周刊接口结构：`code/data/config/data.list`。
- 脚本会同步 `weekly`、`video`、`video_category`，按 `weekly.number` 和 `video.bvid` 做更新。

## 约定

- 前端默认通过 `/api` 调用后端。
- 视频列表统一使用 `thumbnail/views/likes/upMaster/category/weekId/watched/notInterested` 字段。
- 首页只负责筛选，`/category/:categoryName` 和 `/week/:weekId` 负责浏览聚合页。

## 验证

- 前端：`npm run lint && npm run test && npm run build`
- 后端：`mvn test`

更多用户体系和鉴权规划见 [docs/auth-roadmap.md](/Users/macbookair/Downloads/front/2/docs/auth-roadmap.md)。
