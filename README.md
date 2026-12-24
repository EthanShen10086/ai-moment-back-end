# ai-moment-back-end

基于 Koa 的后端服务。

## 环境要求

- Node.js >= 18
- pnpm
- MySQL

## 快速开始

```bash
cp .env.example .env
# 编辑 .env，填入真实的数据库账号和密钥
pnpm install
pnpm start
```

开发模式：

```bash
pnpm dev
```

健康检查：`GET /healthz`

## 环境变量

真实密钥只通过环境变量或本地 `.env` / `.env.*` 提供，不要提交到仓库。

| 变量 | 必填 | 说明 |
| --- | --- | --- |
| `APP_HOST` | 否 | 服务对外地址，默认 `http://localhost` |
| `APP_PORT` | 否 | 监听端口，默认 `3000` |
| `NODE_ENV` | 否 | `development` / `production` / `test` |
| `MYSQL_HOST` | 否 | MySQL 主机，默认 `localhost` |
| `MYSQL_PORT` | 否 | MySQL 端口，默认 `3306` |
| `MYSQL_DATABASE` | 是 | 数据库名 |
| `MYSQL_USER` | 是 | 数据库用户 |
| `MYSQL_PASSWORD` | 是 | 数据库密码 |
| `APP_KEYS` | 生产必填 | Cookie 签名密钥，多个值用逗号分隔 |
| `CORS_ORIGIN` | 否 | CORS 允许的来源，生产环境应配置为具体前端域名 |
| `JWT_PRIVATE_KEY` | 否 | JWT RS256 私钥 PEM；未设置时读取 `config/keys/private.key` |
| `JWT_PUBLIC_KEY` | 否 | JWT RS256 公钥 PEM；未设置时读取 `config/keys/public.key` |

可参考 [`.env.example`](.env.example)。`.env` 与 `.env.*`（不含 `.env.example`）已被 `.gitignore` 忽略。

## 密钥与安全

- 不要把 `.env.prod`、数据库密码、JWT 私钥或其他凭据提交到 Git。
- 如果历史提交中出现过真实密码，请立即轮换该凭据。仅从当前代码中删除文件并不能清除 Git 历史中的泄露。
- 生产环境错误响应不会返回堆栈或内部异常细节。
- 日志会对 `password`、`token`、`authorization` 等敏感字段做脱敏。

## 常用脚本

```bash
pnpm lint
pnpm test
pnpm build
pnpm audit
```

## 数据库

初始化脚本见 [`script/koa_cli.sql`](script/koa_cli.sql)。
