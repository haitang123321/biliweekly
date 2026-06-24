# 鉴权与用户体系规划

## 目标

- 把当前“本地 token 预留、后端未实现”的状态收口为可落地的用户体系。
- 让视频标记、收藏、偏好设置都能和真实用户绑定。

## 阶段 1

- 后端引入 `users`、`refresh_tokens`、`user_sessions` 基础表。
- 提供 `POST /api/auth/login`、`POST /api/auth/refresh`、`POST /api/auth/logout`。
- 前端把 `localStorage token` 改成 access token + refresh token 生命周期管理。

## 阶段 2

- 将 `user_mark`、`user_favorite` 从“隐含单用户”改成带 `user_id` 的多用户模型。
- 所有写接口从“只传 videoId”改为“由鉴权上下文推导 userId”。

## 阶段 3

- 加角色模型：`admin`、`editor`、`viewer`。
- 将视频导入、删除、后台维护接口限制到管理角色。

## 前端配套

- 增加登录页、会话过期提示、401 自动刷新和统一跳转。
- React Query 层增加鉴权失效处理，避免每个页面单独兜底。
