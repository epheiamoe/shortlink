# 部署指南

## 前置条件

- Cloudflare 账号
- GitHub 账号
- 已配置 DNS 的两个域名（或子域名）

## 步骤 1：创建 GitHub OAuth App

1. 登录 GitHub，进入 Settings → Developer settings → OAuth Apps
2. 点击 "New OAuth App"
3. 填写信息：
   - Application name: `Shorty`（或你的品牌名）
   - Homepage URL: `https://www.your-short.link`
   - Authorization callback URL: `https://www.your-short.link/api/auth/callback`
4. 点击 "Register application"
5. 记录 **Client ID**
6. 点击 "Generate a new client secret"，记录 **Client Secret**

## 步骤 2：创建私有数据仓库

1. 在 GitHub 创建新仓库，设为 **Private**
2. 仓库名如 `short-links-data`
3. 创建 `_redirects` 文件：
   ```
   /   /index.html   302
   ```

## 步骤 3：配置本项目

1. Fork 或克隆本仓库
2. 修改根目录 `config.json`：
   - `deployment.shortDomain`: 你的短域名
   - `deployment.wwwDomain`: 你的控制台域名
   - `deployment.repoOwner`: 你的 GitHub 用户名
   - `deployment.repoName`: 刚才创建的私有仓库名
3. 提交并推送到 GitHub

## 步骤 4：部署短链接项目（项目 A）

1. 进入 Cloudflare Pages 控制台
2. 创建项目，连接 GitHub 仓库
3. 构建设置：
   - **Build command**:（留空，不构建）
   - **Build output directory**: `/`（根目录）
4. 绑定自定义域名：`s.yourdomain.com`

## 步骤 5：部署控制台项目（项目 B）

1. 在同一仓库创建第二个 Pages 项目
2. 构建设置：
   - **Build command**: `cd www && npm install && npm run build`
   - **Build output directory**: `www/dist`
3. 在 Settings → Functions 中：
   - **Functions directory**: `www/functions`
4. 绑定自定义域名：`www.yourdomain.com`

## 步骤 6：配置环境变量

在控制台项目的 Pages 设置 → Environment variables 中：

```
GITHUB_CLIENT_ID=xxx
GITHUB_CLIENT_SECRET=xxx
SESSION_SECRET=xxx  # 运行: openssl rand -hex 32
CALLBACK_URL=https://www.yourdomain.com/api/auth/callback
AUTH_MODE=personal
ALLOWED_USERS=your-github-username
```

或组织模式：

```
AUTH_MODE=org
GITHUB_ORG_NAME=your-org-name
```

## 步骤 7：验证

1. 访问 `https://www.yourdomain.com`，应看到介绍页
2. 点击登录，完成 GitHub OAuth
3. 进入 `/admin`，尝试创建短链接
4. 保存后，访问 `https://s.yourdomain.com/你的短码`，应正确跳转

## 故障排查

| 问题 | 解决方案 |
|------|----------|
| OAuth 回调失败 | 检查 `CALLBACK_URL` 是否与 GitHub OAuth App 中设置的一致 |
| 403 无权访问 | 检查 `AUTH_MODE` 和 `ALLOWED_USERS`/`GITHUB_ORG_NAME` |
| API 返回 404 | 确认 Functions directory 设置为 `www/functions` |
| 保存失败 | 确认数据仓库是 Private 且 OAuth App 有 `repo` 权限 |
