# invest-hub · 投资监测看板中心 (`invest.yygq.me`)

Cloudflare Worker 统一聚合入口与子路径反向代理，将 5 个独立投资监测看板统一托管至单域名 `https://invest.yygq.me`。

## 路由映射

| 路径 | 上游 Cloudflare Pages Origin | 说明 |
|---|---|---|
| `/` | Worker 内置聚合页 | 投资监测看板中心（总览卡片 + 顶部 Tab 同源 iframe 切换 + `llms.txt` 一键复制） |
| `/etf-flow/` | `https://national-team-etf-flow.pages.dev` | 国家队 ETF 每日净买入卖出报表 |
| `/rotation/` | `https://rotation-monitor-azr.pages.dev` | 创业板指 vs 红利低波轮动监控 |
| `/earl/` | `https://earl-etf-dashboard.pages.dev` | EarlETF 图表周刊（含 `/earl/anchor_v2` 五年之锚 v2） |
| `/economy/` | `https://us-world-economy-dashboard.pages.dev` | 美股 / 世界经济温度计 |
| `/etf-lsi/` | `https://etf-lsi-6df.pages.dev` | ETF 持仓背离 + 美联储宏观 LSI 看板 |

- 后端共享数据接口仍独立托管于 `https://stock-api.yygq.me`（`jameszzzqaq/a-stock-api`）。
- 访问不带末尾斜杠的前缀（如 `/etf-flow`）会自动返回 `301` 重定向至 `/etf-flow/`（保留查询参数）。
- 上游返回的 `3xx` 相对路径重定向（例如 Cloudflare Pages Clean URLs 的 `/anchor_v2.html` -> `308 Location: /anchor_v2`）会自动改写为 `/<prefix>/...`，防止跳出子路径。

## 部署

### 本地部署

```bash
wrangler deploy
```

### GitHub Actions 自动部署

推送至 `main` 分支自动触发 `.github/workflows/deploy.yml` 并执行全路由冒烟测试。需要配置仓库 Secrets：

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

## 致谢

看板内容改编自 [wj624](https://github.com/wj624) 与 [wwww1998](https://github.com/wwww1998) 的开源项目。
