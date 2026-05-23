# Plan: Shorty Serverless 短链接服务

## 需求理解

构建一个开源的 serverless 短链接管理工具，基于 Cloudflare Pages + GitHub 仓库文件（_redirects）实现零数据库运维。

## 核心约束

- 不使用 KV、D1 或任何外部数据库
- 单仓库管理两个 Pages 项目
- 支持个人/组织两种权限模式
- 符合 TransCircle 设计规范但不硬编码其品牌内容
- 批量保存 + 冲突检测

## 任务分解

1. [x] 创建项目基础结构（config.json, index.html, _redirects）
2. [x] 搭建前端控制台（Vite + React + TypeScript）
3. [x] 实现设计系统（Light/Dark/Contrast 三主题）
4. [x] 实现 Pages Functions API（OAuth + GitHub API）
5. [x] 实现控制台 UI（列表/增删改/批量保存/冲突检测）
6. [x] 编写 README 和部署文档
7. [ ] 验证构建和类型检查
8. [ ] 修复构建错误

## 架构决策

- 前端使用 React Router 做 SPA 路由，/admin/* 由 Pages _redirects 回退到 index.html
- 后端使用文件路由式 Pages Functions（api/auth/login.ts 等）
- config.json 通过 vite.config.ts 构建时注入到前端和 functions/_config.ts
- Session 使用 signed cookie，无需外部存储
- 冲突检测在前端完成（重新拉取远程 → 对比 → 提交）

## 风险点

- Cloudflare Pages Functions 的 TypeScript 编译可能在部署时出错，需要验证 import 路径
- GitHub API 速率限制（未做重试/退避）
- 并发冲突检测依赖前端重新拉取，非原子操作
