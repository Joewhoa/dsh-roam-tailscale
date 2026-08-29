import { config } from './config.js';
import { DshClient } from './dsh/client.js';
import { JsonStore } from './store.js';
import { Bridge } from './bridge.js';
import { createBridgeServer } from './server.js';

const log = console;

async function main() {
  const dsh = new DshClient(config.dsh.baseUrl);

  // 冒烟：确认 DSH 可达。
  try {
    await dsh.sessionList({});
    log.info(`[startup] DSH 可达: ${config.dsh.baseUrl}`);
  } catch (e) {
    log.error('[startup] DSH 不可达，退出:', e.message);
    process.exit(1);
  }

  const store = new JsonStore(config.store.path);
  // Tailscale 版：不传 wecom（Bridge 内部会用 no-op），不含企业微信桥接。
  const bridge = new Bridge({ dsh, store, config, log });
  await bridge.start();

  const server = createBridgeServer({ bridge, config, log });
  server.listen(config.server.port, () => {
    log.info(`[startup] 桥接已启动: http://127.0.0.1:${config.server.port}`);
    log.info('[startup] 本版本为 Tailscale 版（免域名）：手机经 Tailscale 访问 https://<机器名>.<tailnet>.ts.net/');
  });

  const shutdown = () => {
    log.info('[startup] 正在关闭…');
    bridge.stop();
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 1500).unref();
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((e) => {
  log.error('[startup] 启动失败:', e);
  process.exit(1);
});