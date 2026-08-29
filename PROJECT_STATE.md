# 项目上下文速查（PROJECT_STATE）—— Tailscale 版

> 本版本为 **Tailscale 版（免域名）**，与 Cloudflare 版同源，但**不含企业微信桥接**。
> 完整文档见 `README.md`。

## 一句话
DSH 远程控制台（Tailscale 版）：把本机 DeepSeek Harness 接入手机/桌面浏览器，**只需 Tailscale**（免域名、零公网暴露），走 DSH loopback `/api` + 桥接 HTTP 服务。

## 运行状态（当前）
- 桥接：`node src/index.js`（127.0.0.1:8787，监听所有网卡）。
- DSH Web：`dsh web`（127.0.0.1:3080）。
- Tailscale：`tailscale serve --bg 8787`（HTTPS 代理，自动证书）。

## 访问方式
- `tailscale status` 看机器名 → 手机浏览器开 `https://<机器名>.<tailnet>.ts.net/`，密码 `WEB_PASSWORD`。
- 只有同一 Tailscale 账号下的设备能连。

## 关键文件
- 项目：`D:\Software\AI Tools\DeepSeek Harness\dsh-roam-tailscale\`
- 前端：`web/index.html`（单文件）；logo：`web/logo.svg`。
- 桥接核心：`src/bridge.js`；Web API+静态：`src/server.js`；DSH 客户端：`src/dsh/client.js`。
- 配置：`.env`；余额密钥：`~/.dsh/.credentials.yaml` 的 `DEEPSEEK_API_KEY`。
- 一键启动：`scripts/start-all.ps1`（Windows）/ `scripts/start-all.sh`（Mac）。

## 核心机制
- 手机/浏览器 → Tailscale（WireGuard 加密）→ `tailscale serve`(HTTPS) → 桥接 8787 → DSH 3080。
- 网页 API（密码 Bearer）：`/web/api/sessions|history|new|send(SSE)|send-queued|cancel|pending|respond|model|balance|cost|status|previews`。

## 关键踩坑
- **Tailscale 版无企业微信**（微信回调需公网 HTTPS，私有网络做不到）。
- **页面能开但 API 403** → 把 `*.ts.net` Host 加进 DSH `trustedHosts`（DNS rebinding 防护）。
- **Windows 装 Tailscale 0x80070643** → 启用 IP Helper：`sc config iphlpsvc start= auto` + `sc start iphlpsvc`。
- 桥接须监听所有网卡（`server.listen(port)` 默认即 `::`/`0.0.0.0`，已验证）。
- 代码注释一律中文；余额密钥只在服务端。

## 工作流约定
改网页端后需要重启桥接：**先发审批确认、等批准、再重启**，避免手机端对话被切断。