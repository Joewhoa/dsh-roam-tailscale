# 项目上线 GitHub 交接文档（Tailscale 版，给接手智能体）

> 本文件写给接手上线/润色的智能体。本版本为 **Tailscale 版（免域名）**：**无企业微信、无 Cloudflare**。先读 `README.md` 与 `PROJECT_STATE.md`。

## 一、项目是什么
DSH 远程控制台（Tailscale 版）：把本机 DeepSeek Harness 接入手机/桌面浏览器，**只需 Tailscale**（免域名、零公网暴露）。桥接走 DSH loopback `/api` + `tailscale serve`(HTTPS) 提供访问。

## 二、功能全览（写 README/简历用）
- 响应式网页（手机抽屉/桌面限宽）；会话列表/切换/新建/打断（按会话独立）；聊天 + 流式（短回复整段升起/长回复转流式 + 断线自动恢复）。
- 提问选项、审批允许/拒绝（含**文本指令输入**）；文件上传（md/txt + 图片）；每条消息复制。
- 余额（¥ 仅人民币）+ 本次对话消费（整段累计）；模型管理（左右两栏：模型/思考强度）；三段式主题；手动刷新。
- 会话缓存秒切 + localStorage 持久化；后台预载开关；未读徽章；清理缓存。
- 一键启动（Windows `.ps1` / Mac `.sh`，幂等 + 开机自启 + `tailscale serve`）。
- **零 npm 依赖、单文件前端**。

## 三、卖点 / 差异化
> 免域名 + 免公网暴露（Tailscale 私有加密隧道）+ 完整 DeepSeek 风格响应式 UI + 零依赖部署。与 Cloudflare 版同源，**面向没有域名的用户**。

## 四、目录结构
```
dsh-roam-tailscale/
├── src/          # bridge.js(核心)、server.js(HTTP/API)、dsh/client.js、config.js、store.js
├── web/index.html# 前端单文件 + logo.svg
├── scripts/      # start-all.ps1/.sh 一键启动(+tailscale serve)、自测脚本
├── README.md / PROJECT_STATE.md / GITHUB_HANDOFF.md
```

## 五、发布前必做
1. `.gitignore`：排除 `.env`、`data/`、`node_modules/`、`*.log`。
2. `LICENSE`：MIT。
3. **去敏**：`.env` 不进仓库；README/PROJECT_STATE 里的密码/密钥改占位/示例。
4. README 加英文版 + 架构图（手机 → Tailscale → serve → 桥接 → DSH）+ 截图/GIF。

## 六、敏感信息（绝不进 GitHub）
- `.env`：`WEB_PASSWORD`、`DSH_URL` 等真实值。
- `~/.dsh/.credentials.yaml`：`DEEPSEEK_API_KEY`（不在项目内，别误抄）。
- `data/mappings.json`：会话映射。

## 七、与 Cloudflare 版的关系
- 项目有两个版本仓库：**Cloudflare 版**（需域名 + 企业微信桥接）与**本版（Tailscale 版，免域名，无企业微信）**。
- 本版发布时在 README 说明两者关系即可，不混淆。

## 八、本地跑起来（演示）
```bash
# 前提：PC + 手机装 Tailscale 并登录同一账号
bash scripts/start-all.sh        # 或 Windows 跑 scripts\start-all.ps1
tailscale status                 # 看机器名
# 手机浏览器开 https://<机器名>.<tailnet>.ts.net/ + WEB_PASSWORD
```

## 九、注意事项
- 代码注释一律中文（用户会亲自看代码）。
- 无企业微信（微信回调需公网 HTTPS，本版免域名所以不含）。
- 页面能开但 API 403 → 把 `*.ts.net` 加入 DSH `trustedHosts`（DNS rebinding 防护）。
- 余额密钥从 `~/.dsh/.credentials.yaml` 读，只在服务端。
- 跨平台：零 npm 依赖、单文件前端，Windows/macOS/Linux 通用。