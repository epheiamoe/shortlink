# 架构概览

## 系统架构

```
┌─────────────────┐         ┌─────────────────────┐
│  SHORT_DOMAIN   │         │    WWW_DOMAIN       │
│  (s.example.com)│         │ (www.example.com)   │
│                 │         │                     │
│  _redirects     │◄───────┤  /admin 控制台 SPA  │
│  index.html     │  302    │  Pages Functions    │
│                 │         │  (OAuth + API)      │
└─────────────────┘         └─────────────────────┘
         ▲                            │
         │                            ▼
         │                   ┌─────────────────┐
         └───────────────────┤  GitHub API     │
                             │  _redirects 文件 │
                             └─────────────────┘
```

## 数据流

1. 用户访问短链接 → Cloudflare Pages 根据 `_redirects` 规则重定向
2. 用户访问 `/admin` → React SPA 加载
3. 用户登录 → Pages Functions 完成 GitHub OAuth
4. 用户操作短链接 → 前端暂存变更 → 点击保存 → API 写入 GitHub 仓库

## 技术选型理由

- **Cloudflare Pages**: 免费、全球 CDN、原生支持 Functions
- **_redirects 文件**: Cloudflare Pages 原生支持，零配置即可实现高性能重定向
- **GitHub API**: 利用 Git 版本控制天然提供审计历史，无需自建数据库
- **React SPA**: 轻量、成熟，适合管理后台这类交互密集型应用

## 安全考量

- `client_secret` 仅存储在 Pages 环境变量中，不暴露给前端
- Session 使用 HttpOnly、Secure、SameSite=Lax Cookie
- 所有 API 均验证 session 和权限
- `_redirects` 目标 URL 由管理员控制，无用户输入直接注入风险
