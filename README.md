# DSH 远程控制台 —— Tailscale 版（免域名）

把本机 **DeepSeek Harness (DSH)** 接入手机/桌面浏览器，**不需要域名**，只需要 **Tailscale**：一个 DeepSeek 风格的**响应式网页**，走 DSH loopback `/api` + 桥接 HTTP 服务 + Tailscale 私有加密隧道。

> 这是项目的 **Tailscale 版**（供没有域名的用户）。另有一个 **Cloudflare 版**（需域名，含企业微信桥接），两者代码同源、互不影响。

---

## English 🇬🇧

A **domain-free** remote console for DeepSeek Harness (DSH): a DeepSeek-styled responsive web UI (sessions, streaming chat, approvals, balance, model switching, cache/preload, file upload, themes) served over a **Tailscale private tunnel** — no public exposure, no domain required.

- **Zero npm dependencies** backend + single-file vanilla frontend (no build step)
- **End-to-end encrypted** via Tailscale (WireGuard); only your own devices can reach it
- **Cross-platform** one-click deploy + auto-start (Windows `.ps1` / macOS `.sh`)

**Stack**: Node.js · WebSocket · SSE · Tailscale serve

---

## 架构

```
手机/桌面浏览器 ── Tailscale（WireGuard，端到端加密，免公网暴露）
        │
        ▼
PC 上的 tailscaled ── tailscale serve（HTTPS 代理，自动证书）
        │
        ▼
桥接(127.0.0.1:8787) ── DSH loopback /api ──► DSH Web(3080)
```

```mermaid
flowchart LR
    Web["📱 手机/桌面浏览器<br/>https://机器名.tailnet.ts.net"] -->|"WireGuard 端到端加密"| TS["tailscale serve<br/>HTTPS 代理（自动证书）"]
    TS --> Bridge["桥接 Node 进程<br/>127.0.0.1:8787"]
    Bridge -->|"loopback /api"| DSH["DSH Web<br/>127.0.0.1:3080"]
```

## 功能

- 会话列表/切换/新建/打断（按会话独立）
- 聊天 + 流式回复（短回复整段升起 / 长回复转流式 + 断线自动恢复）
- 提问选项按钮、审批允许/拒绝（含**文本指令输入**）
- 文件上传（md/txt 文本 + 图片）、每条消息复制按钮
- 余额（¥ 仅人民币）+ 本次对话消费（整段对话累计）
- 模型管理（状态条 + 左右两栏：模型/思考强度）
- 三段式主题（深色/浅色/自动随系统）、手动刷新
- 会话缓存秒切 + localStorage 持久化、后台预载开关、未读徽章、清理缓存
- 响应式：手机抽屉侧栏 / 桌面居中限宽

## 快速开始（免域名）

### 前提
1. PC 与手机都装 **Tailscale**（https://tailscale.com/download）并登录**同一个账号**。
2. 手机保持 Tailscale 在线。

### 一键启动
```bash
# Windows：右键"使用 PowerShell 运行"
scripts\start-all.ps1

# macOS / Linux
bash scripts/start-all.sh
```
脚本幂等拉起 `dsh web` + 桥接，并启用 `tailscale serve`（HTTPS：`ts.net → 127.0.0.1:8787`）。

### 访问
1. `tailscale status` 看本机名字（如 `desktop-xxx`）与 tailnet。
2. 手机浏览器打开：
   ```
   https://<机器名>.<你的tailnet>.ts.net/
   ```
3. 输入 `.env` 里配置的 `WEB_PASSWORD`，即可使用。

## 配置（`.env`）

```ini
DSH_URL=http://127.0.0.1:3080
DSH_CWD=你的工作目录
DSH_AGENT_PRESET=cordis
BRIDGE_PORT=8787
BRIDGE_STORE=./data/mappings.json
WEB_PASSWORD=你的密码
```

> 余额密钥：桥接自动读 `~/.dsh/.credentials.yaml` 的 `DEEPSEEK_API_KEY`，密钥只在服务端。

## 安全

- 只有登录了同一 Tailscale 账号的设备能访问（端到端加密，**零公网暴露**，扫描器找不到）。
- 吊销设备：https://login.tailscale.com/admin

## 常见问题

- **手机打不开** → 确认手机 Tailscale 在线、与 PC 同一账号；`tailscale status` 两边都 online。
- **页面能开但 API 403** → 把 `https://<机器名>.<tailnet>.ts.net` 的 Host 加入 DSH 的 `trustedHosts`（见 DSH 文档），这是 DNS rebinding 防护。
- **Windows 装 Tailscale 报 0x80070643** → 先启用 IP Helper：`sc config iphlpsvc start= auto` + `sc start iphlpsvc`。

## 与 Cloudflare 版的关系

- **Cloudflare 版**：`chat.你的域名`，需域名，含企业微信桥接。
- **Tailscale 版（本版）**：免域名，纯网页，无企业微信（微信回调需要公网 HTTPS，Tailscale 私有网络做不到）。
- 两者代码同源、互不影响；本仓库为 Tailscale 版。