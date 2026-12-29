# invest-hub · 投资监测看板中心 (`invest.yygq.me`)

Cloudflare Worker 统一聚合入口、子路径反向代理、定时调度中心与实时新鲜度监控，将 5 个独立投资监测看板统一托管至单域名 `https://invest.yygq.me`。

## 路由映射

| 路径 | 上游 Cloudflare Pages Origin | 说明 |
|---|---|---|
| `/` | Worker 内置聚合页 | 投资监测看板中心（总览卡片 + 实时新鲜度监控 + 顶部 Tab 同源 iframe 切换 + `llms.txt` / MCP 一键复制） |
| `/_status.json` | Worker 实时聚合 | 5 个看板的北京时间更新时间、相对耗时与周末感知状态（`ok` / `warn` / `stale` / `unknown`） |
| `/llms.txt` | Worker 内置索引 | 全站 AI 数据与 Remote MCP / Skills 接入索引 |
| `/mcp` | 独立 Worker (`invest-mcp`) | Remote MCP Server（Streamable HTTP，通过 Worker Route `invest.yygq.me/mcp*` 接管，公开 4 工具 + Bearer Token 解锁实时 2 工具） |
| `/etf-flow/` | `https://national-team-etf-flow.pages.dev` | 国家队 ETF 每日净买入卖出报表 |
| `/rotation/` | `https://rotation-monitor-azr.pages.dev` | 创业板指 vs 红利低波轮动监控 |
| `/earl/` | `https://earl-etf-dashboard.pages.dev` | EarlETF 图表周刊（含 `/earl/anchor_v2` 五年之锚 v2） |
| `/economy/` | `https://us-world-economy-dashboard.pages.dev` | 美股 / 世界经济温度计 |
| `/etf-lsi/` | `https://etf-lsi-6df.pages.dev` | ETF 持仓背离 + 美联储宏观 LSI 看板 |

- 后端共享数据接口仍独立托管于 `https://stock-api.yygq.me`（`jameszzzqaq/a-stock-api`）。
- 看板代理仅接受 `GET` 和 `HEAD`，其他方法返回 `405`。聚合页与看板仅允许同源 iframe 嵌入，代理保留上游 CSP 中的其他指令。
- `/_status.json` 的并发探测在同一 Worker 实例内合并。手动刷新（`?nocache=1`）返回 `no-store`，刷新完成后 20 秒内复用结果。普通请求仍返回 `public, max-age=60`。
- 访问不带末尾斜杠的前缀（如 `/etf-flow`）会自动返回 `301` 重定向至 `/etf-flow/`（保留查询参数）。
- 上游返回的 `3xx` 相对路径重定向（例如 Cloudflare Pages Clean URLs 的 `/anchor_v2.html` -> `308 Location: /anchor_v2`）会自动改写为 `/<prefix>/...`，防止跳出子路径。

## Cron 定时调度（Cloudflare Worker Cron Triggers）

使用 3 条精准 Cron Trigger，按时通过 GitHub `workflow_dispatch` 触发 5 个看板仓库更新（避免 GitHub Actions 原生 `schedule` 的延迟与丢单）：

| Cron (UTC) | 触发时刻（北京时间） | 目标仓库 & 工作流 |
|---|---|---|
| `30 10,22 * * *` | 每日 18:30 / 每日 06:30 | `jameszzzqaq/earl-etf-dashboard` (`update.yml`) / `jameszzzqaq/us-world-economy-dashboard` (`update.yml`) |
| `0 15,16 * * *` | 工作日 23:00 / 每日 00:00 | `jameszzzqaq/national-team-etf-flow` (`daily-refresh.yml`) / `jameszzzqaq/rotation-monitor` (`daily_update.yml`) |
| `17 13 * * MON-FRI` | 工作日 21:17 | `jameszzzqaq/etf-lsi` (`daily.yml`) |

Worker Secret：`GH_DISPATCH_TOKEN`（Fine-grained PAT，具备 5 个看板仓库的 `Actions: Read and write` 权限）。

## 部署

### 本地测试（Node.js 24）

```bash
node --test worker.test.mjs
wrangler deploy --dry-run
```

### 本地部署

```bash
wrangler deploy
```

### GitHub Actions 自动部署

推送至 `main` 分支自动触发 `.github/workflows/deploy.yml` 并执行全路由与 `/_status.json` 冒烟测试。需要配置仓库 Secrets：

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

## 致谢

看板内容改编自 [wj624](https://github.com/wj624) 与 [wwww1998](https://github.com/wwww1998) 的开源项目。
