// invest-hub — Unified Aggregation Hub, Subpath Reverse Proxy,
// Cron Dispatcher & Live Freshness Monitor for invest.yygq.me

const GH_OWNER = "jameszzzqaq";
const BJ_OFFSET_MS = 8 * 3600 * 1000;
const HOUR_MS = 3600 * 1000;
const MINUTE_MS = 60 * 1000;

const ROUTES = {
  "etf-flow": "https://national-team-etf-flow.pages.dev",
  "rotation": "https://rotation-monitor-azr.pages.dev",
  "earl":     "https://earl-etf-dashboard.pages.dev",
  "economy":  "https://us-world-economy-dashboard.pages.dev",
  "etf-lsi":  "https://etf-lsi-6df.pages.dev",
};

const DASHBOARD_META = {
  "etf-flow": {
    name: "国家队 ETF 资金流",
    schedule: "工作日 23:00",
    mode: "weekday",
    bjHour: 23,
    bjMin: 0,
  },
  "rotation": {
    name: "科技红利轮动监控",
    schedule: "每日 00:00",
    mode: "daily",
    bjHour: 0,
    bjMin: 0,
  },
  "earl": {
    name: "EarlETF 图表周刊",
    schedule: "每日 18:30",
    mode: "daily",
    bjHour: 18,
    bjMin: 30,
  },
  "economy": {
    name: "美股 / 世界经济温度计",
    schedule: "每日 06:30",
    mode: "daily",
    bjHour: 6,
    bjMin: 30,
  },
  "etf-lsi": {
    name: "ETF 持仓背离 + 宏观 LSI",
    schedule: "工作日 21:17",
    mode: "weekday",
    bjHour: 21,
    bjMin: 17,
  },
};

const ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#1e3a8a"/>
    </linearGradient>
    <linearGradient id="line" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0%" stop-color="#38bdf8"/>
      <stop offset="100%" stop-color="#34d399"/>
    </linearGradient>
  </defs>
  <rect width="128" height="128" rx="28" fill="url(#g)"/>
  <path d="M22 92 L46 66 L66 76 L98 34" fill="none" stroke="url(#line)" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="98" cy="34" r="7" fill="#34d399"/>
  <path d="M22 102 H106" stroke="#475569" stroke-width="4" stroke-linecap="round"/>
</svg>`;

const MANIFEST_JSON = JSON.stringify({
  name: "投资监测看板中心 · Invest Hub",
  short_name: "Invest Hub",
  description: "统一聚合国家队 ETF、科技红利轮动、EarlETF、美股宏观温度计与 ETF+LSI 监测看板",
  start_url: "/",
  scope: "/",
  display: "standalone",
  background_color: "#0b1120",
  theme_color: "#0f172a",
  icons: [
    { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any maskable" }
  ]
}, null, 2);

const LLMS_INDEX_TXT = `# 投资监测看板中心 · Invest Hub AI 数据与 MCP 索引

> 主站：https://invest.yygq.me/
> 新鲜度监控：https://invest.yygq.me/_status.json
> Remote MCP Server（Streamable HTTP）：https://invest.yygq.me/mcp
> MCP 健康检查：https://invest.yygq.me/mcp/health
> MCP 与投资决策 Skills 源码：https://github.com/jameszzzqaq/invest-mcp

## 推荐接入方式：Remote MCP Server

- **公开免鉴权（Public Tier，4 个工具）**：\`invest_status\`、\`invest_market_brief\`、\`invest_get_dashboard\`、\`invest_query_series\`（另含 Resources 与 Prompts）
- **个人完整版（Personal Tier，Bearer Token，额外解锁 2 个实时工具）**：\`invest_cn_realtime\`、\`invest_security_lookup\`
- Claude Code 一键接入：\`claude mcp add --transport http invest https://invest.yygq.me/mcp\`

## 投资决策 Skills（jameszzzqaq/invest-mcp/skills/）

- \`invest-daily-brief\`：每日跨市场盘后简报与尾部风险/危机雷达
- \`invest-decision-review\`：估值 + 情绪/资金流 + 流动性/风险三维度交叉印证与证伪框架
- \`invest-portfolio-advisor\`：结合本机私有持仓档案的风格暴露体检与再平衡备忘

## 五大看板机器可读直连地址

| 看板 | 在线页 | 轻量快照 (JSON) | 大模型摘要 (Markdown) | 全历史数据 |
|---|---|---|---|---|
| 国家队 ETF 资金流 | https://invest.yygq.me/etf-flow/ | https://invest.yygq.me/etf-flow/latest.json | https://invest.yygq.me/etf-flow/llms.txt | — |
| 科技红利轮动监控 | https://invest.yygq.me/rotation/ | https://invest.yygq.me/rotation/latest.json | https://invest.yygq.me/rotation/llms.txt | — |
| EarlETF 图表周刊 | https://invest.yygq.me/earl/ | https://invest.yygq.me/earl/latest.json | https://invest.yygq.me/earl/llms.txt | https://invest.yygq.me/earl/data.json |
| 美股 / 世界经济温度计 | https://invest.yygq.me/economy/ | https://invest.yygq.me/economy/latest.json | https://invest.yygq.me/economy/llms.txt | https://invest.yygq.me/economy/data.json |
| ETF 持仓背离 + 宏观 LSI | https://invest.yygq.me/etf-lsi/ | https://invest.yygq.me/etf-lsi/latest.json | https://invest.yygq.me/etf-lsi/llms.txt | https://invest.yygq.me/etf-lsi/data.json |

## 使用纪律

1. 先核查 \`/_status.json\` 或调用 \`invest_status\` 确认各看板数据新鲜度与最新行情日（\`asof\`）。
2. 所有数值以接口原值为准，禁止凭记忆补数或自行重算；结论须多维度交叉印证并附带数据日。
3. 本站仅提供公开数据聚合与个人研究工具，不构成任何投资建议。
`;

const HUB_HTML = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <title>投资监测看板中心 · Invest Hub</title>
  <meta name="description" content="聚合国家队 ETF、科技红利轮动、EarlETF 图表周刊、美股与世界经济温度计、ETF+LSI 宏观监测看板">
  <meta name="theme-color" content="#0f172a">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
  <meta name="apple-mobile-web-app-title" content="Invest Hub">
  <link rel="icon" type="image/svg+xml" href="/icon.svg">
  <link rel="apple-touch-icon" href="/icon.svg">
  <link rel="manifest" href="/manifest.json">
  <style>
    :root {
      --bg: #0b1120;
      --surface: #111827;
      --surface-2: #1e293b;
      --border: rgba(148, 163, 184, 0.16);
      --border-hover: rgba(56, 189, 248, 0.45);
      --text: #f1f5f9;
      --muted: #94a3b8;
      --accent: #38bdf8;
      --accent-2: #34d399;
      --ok: #34d399;
      --warn: #fbbf24;
      --stale: #f87171;
      --unknown: #64748b;
      --topbar-h: 52px;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      height: 100%;
      background: var(--bg);
      color: var(--text);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
      -webkit-font-smoothing: antialiased;
      overflow: hidden;
    }
    .app {
      display: flex;
      flex-direction: column;
      height: 100vh;
      height: 100dvh;
    }
    .topbar {
      height: var(--topbar-h);
      flex: 0 0 var(--topbar-h);
      background: rgba(15, 23, 42, 0.96);
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 0 14px;
      z-index: 20;
      backdrop-filter: blur(8px);
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 700;
      font-size: 14px;
      letter-spacing: 0.2px;
      color: var(--text);
      text-decoration: none;
      white-space: nowrap;
      flex-shrink: 0;
      margin-right: 4px;
    }
    .brand img {
      width: 24px;
      height: 24px;
      border-radius: 6px;
    }
    .tabs {
      display: flex;
      align-items: center;
      gap: 4px;
      overflow-x: auto;
      scrollbar-width: none;
      flex: 1 1 auto;
      min-width: 0;
      padding: 4px 0;
    }
    .tabs::-webkit-scrollbar { display: none; }
    .tab-btn {
      appearance: none;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      border: 1px solid transparent;
      background: transparent;
      color: var(--muted);
      font-size: 13px;
      font-weight: 500;
      padding: 6px 11px;
      border-radius: 8px;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.15s ease;
    }
    .tab-btn:hover {
      color: var(--text);
      background: rgba(148, 163, 184, 0.1);
    }
    .tab-btn.active {
      color: #0b1120;
      background: linear-gradient(135deg, #38bdf8, #34d399);
      font-weight: 600;
    }
    .tab-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--unknown);
      flex-shrink: 0;
      transition: background 0.2s ease, box-shadow 0.2s ease;
    }
    .tab-dot.ok { background: var(--ok); box-shadow: 0 0 6px rgba(52, 211, 153, 0.7); }
    .tab-dot.warn { background: var(--warn); box-shadow: 0 0 6px rgba(251, 191, 36, 0.7); }
    .tab-dot.stale { background: var(--stale); box-shadow: 0 0 6px rgba(248, 113, 113, 0.7); }
    .tab-btn.active .tab-dot {
      border: 1px solid rgba(11, 17, 32, 0.45);
      box-shadow: none;
    }
    .top-actions {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }
    .icon-btn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      border: 1px solid var(--border);
      background: var(--surface-2);
      color: var(--text);
      font-size: 12px;
      padding: 5px 10px;
      border-radius: 7px;
      cursor: pointer;
      text-decoration: none;
      white-space: nowrap;
      transition: border-color 0.15s ease, background 0.15s ease;
    }
    .icon-btn:hover {
      border-color: var(--border-hover);
      background: #273549;
    }
    .top-actions.hidden { display: none; }

    .stage {
      position: relative;
      flex: 1 1 auto;
      min-height: 0;
      overflow: hidden;
    }
    .overview-pane {
      position: absolute;
      inset: 0;
      overflow-y: auto;
      padding: 28px 20px 44px;
      background:
        radial-gradient(ellipse 80% 50% at 20% 0%, rgba(56, 189, 248, 0.12), transparent 60%),
        radial-gradient(ellipse 60% 40% at 85% 10%, rgba(52, 211, 153, 0.08), transparent 55%),
        var(--bg);
    }
    .overview-pane.hidden { display: none; }
    .container {
      max-width: 1160px;
      margin: 0 auto;
    }
    .hero {
      margin-bottom: 24px;
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      justify-content: space-between;
      gap: 14px;
    }
    .hero h1 {
      font-size: 24px;
      font-weight: 700;
      letter-spacing: -0.3px;
      margin-bottom: 6px;
    }
    .hero p {
      color: var(--muted);
      font-size: 14px;
      line-height: 1.5;
    }
    .hero-pills {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }
    .pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      color: #bae6fd;
      background: rgba(56, 189, 248, 0.1);
      border: 1px solid rgba(56, 189, 248, 0.25);
      padding: 5px 11px;
      border-radius: 999px;
      white-space: nowrap;
    }
    .pill-btn {
      cursor: pointer;
      color: #e2e8f0;
      background: rgba(30, 41, 59, 0.85);
      border: 1px solid var(--border);
      transition: border-color 0.15s ease, background 0.15s ease;
    }
    .pill-btn:hover {
      border-color: var(--border-hover);
      background: #273549;
    }
    .pill-btn:disabled {
      opacity: 0.6;
      cursor: default;
    }
    .pill-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--unknown);
    }
    .pill-dot.ok { background: var(--ok); box-shadow: 0 0 8px var(--ok); }
    .pill-dot.warn { background: var(--warn); box-shadow: 0 0 8px var(--warn); }
    .pill-dot.stale { background: var(--stale); box-shadow: 0 0 8px var(--stale); }

    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 16px;
    }
    .card {
      background: rgba(17, 24, 39, 0.88);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 18px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      transition: transform 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .card:hover {
      transform: translateY(-2px);
      border-color: var(--border-hover);
      box-shadow: 0 12px 28px rgba(0, 0, 0, 0.35);
    }
    .card-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 10px;
    }
    .card-title {
      font-size: 16px;
      font-weight: 700;
      color: var(--text);
      margin-bottom: 3px;
    }
    .card-path {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 12px;
      color: var(--accent);
    }
    .badge {
      font-size: 11px;
      color: var(--muted);
      background: rgba(148, 163, 184, 0.1);
      border: 1px solid var(--border);
      padding: 3px 8px;
      border-radius: 999px;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .card-desc {
      font-size: 13px;
      color: #cbd5e1;
      line-height: 1.6;
      flex: 1;
    }
    .freshness-box {
      display: flex;
      flex-direction: column;
      gap: 5px;
      padding: 9px 11px;
      border-radius: 9px;
      background: rgba(15, 23, 42, 0.7);
      border: 1px solid rgba(148, 163, 184, 0.12);
      font-size: 12px;
    }
    .freshness-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }
    .status-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-weight: 600;
      font-size: 12px;
      color: var(--muted);
    }
    .status-chip.ok { color: #6ee7b7; }
    .status-chip.warn { color: #fde68a; }
    .status-chip.stale { color: #fca5a5; }
    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--unknown);
      flex-shrink: 0;
    }
    .status-chip.ok .status-dot { background: var(--ok); box-shadow: 0 0 8px rgba(52, 211, 153, 0.65); }
    .status-chip.warn .status-dot { background: var(--warn); box-shadow: 0 0 8px rgba(251, 191, 36, 0.65); }
    .status-chip.stale .status-dot { background: var(--stale); box-shadow: 0 0 8px rgba(248, 113, 113, 0.65); }
    .freshness-age {
      color: var(--muted);
      font-variant-numeric: tabular-nums;
    }
    .freshness-sub {
      color: var(--muted);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
      font-size: 11.5px;
      font-variant-numeric: tabular-nums;
    }
    .card-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      padding-top: 4px;
      border-top: 1px solid rgba(148, 163, 184, 0.1);
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      font-size: 12px;
      font-weight: 500;
      padding: 7px 12px;
      border-radius: 8px;
      cursor: pointer;
      text-decoration: none;
      border: 1px solid var(--border);
      background: var(--surface-2);
      color: var(--text);
      transition: all 0.15s ease;
    }
    .btn:hover {
      border-color: var(--border-hover);
      background: #273549;
    }
    .btn-primary {
      border: none;
      color: #0b1120;
      background: linear-gradient(135deg, #38bdf8, #34d399);
      font-weight: 600;
    }
    .btn-primary:hover {
      filter: brightness(1.06);
      background: linear-gradient(135deg, #38bdf8, #34d399);
    }
    .btn-copied {
      border-color: rgba(52, 211, 153, 0.6);
      color: #6ee7b7;
      background: rgba(16, 185, 129, 0.15);
    }
    .footer {
      margin-top: 28px;
      padding-top: 16px;
      border-top: 1px solid var(--border);
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 10px;
      font-size: 12px;
      color: var(--muted);
    }
    .footer a {
      color: #93c5fd;
      text-decoration: none;
    }
    .footer a:hover { text-decoration: underline; }

    .frame-host {
      position: absolute;
      inset: 0;
      background: #fff;
    }
    .frame-host.hidden { display: none; }
    .dash-frame {
      width: 100%;
      height: 100%;
      border: none;
      display: none;
      background: #fff;
    }
    .dash-frame.active { display: block; }

    .toast {
      position: fixed;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%) translateY(16px);
      background: rgba(15, 23, 42, 0.95);
      color: #f8fafc;
      border: 1px solid rgba(52, 211, 153, 0.45);
      padding: 8px 16px;
      border-radius: 999px;
      font-size: 13px;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.2s ease, transform 0.2s ease;
      z-index: 50;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
    }
    .toast.show {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }

    @media (max-width: 640px) {
      .brand span { display: none; }
      .topbar { padding: 0 10px; gap: 6px; }
      .tab-btn { padding: 6px 9px; font-size: 12.5px; }
      .overview-pane { padding: 18px 14px 36px; }
      .hero h1 { font-size: 20px; }
      .grid { grid-template-columns: 1fr; }
      .icon-btn .lbl { display: none; }
    }
  </style>
</head>
<body>
  <div class="app">
    <header class="topbar">
      <a class="brand" href="#overview" onclick="switchTab('overview'); return false;">
        <img src="/icon.svg" alt="Invest Hub">
        <span>投资监测看板中心</span>
      </a>
      <nav class="tabs" id="tabBar" aria-label="看板切换">
        <button class="tab-btn active" data-tab="overview">总览</button>
        <button class="tab-btn" data-tab="etf-flow"><span class="tab-dot" data-dot="etf-flow"></span>国家队 ETF</button>
        <button class="tab-btn" data-tab="rotation"><span class="tab-dot" data-dot="rotation"></span>科技红轮动</button>
        <button class="tab-btn" data-tab="earl"><span class="tab-dot" data-dot="earl"></span>EarlETF</button>
        <button class="tab-btn" data-tab="economy"><span class="tab-dot" data-dot="economy"></span>美股与世界经济</button>
        <button class="tab-btn" data-tab="etf-lsi"><span class="tab-dot" data-dot="etf-lsi"></span>ETF + LSI</button>
      </nav>
      <div class="top-actions hidden" id="topActions">
        <button class="icon-btn" id="reloadBtn" title="刷新当前看板">↻ <span class="lbl">刷新</span></button>
        <a class="icon-btn" id="openNewBtn" href="/" target="_blank" rel="noopener" title="新窗口打开">↗ <span class="lbl">新窗口</span></a>
      </div>
    </header>

    <main class="stage">
      <section class="overview-pane" id="overviewPane">
        <div class="container">
          <div class="hero">
            <div>
              <h1>投资监测看板中心</h1>
              <p>A 股宽基资金流、风格轮动、市场温度计、全球宏观与美联储流动性压力 —— 单域名一站式监测与 AI 数据入口。</p>
            </div>
            <div class="hero-pills">
              <div class="pill" id="overallStatusPill"><span class="pill-dot" id="overallDot"></span><span id="overallText">正在检测数据新鲜度…</span></div>
              <button class="pill pill-btn" id="refreshStatusBtn" type="button">↻ 刷新状态</button>
            </div>
          </div>

          <div class="grid">
            <article class="card" data-card="etf-flow">
              <div class="card-head">
                <div>
                  <div class="card-title">国家队 ETF 资金流</div>
                  <div class="card-path">/etf-flow/</div>
                </div>
                <span class="badge">A股 · 资金面</span>
              </div>
              <p class="card-desc">中央汇金 / 国家队核心宽基 ETF 每日份额变化与净买入卖出估算报表，追踪护盘与减持节奏。</p>
              <div class="freshness-box" data-status="etf-flow">
                <div class="freshness-top">
                  <span class="status-chip"><span class="status-dot"></span>检测中…</span>
                  <span class="freshness-age">--</span>
                </div>
                <div class="freshness-sub"><span>更新：--</span><span>计划：工作日 23:00</span></div>
              </div>
              <div class="card-actions">
                <button class="btn btn-primary" onclick="switchTab('etf-flow')">打开看板</button>
                <a class="btn" href="/etf-flow/" target="_blank" rel="noopener">新窗口 ↗</a>
                <button class="btn" data-copy="https://invest.yygq.me/etf-flow/llms.txt">复制 llms.txt</button>
              </div>
            </article>

            <article class="card" data-card="rotation">
              <div class="card-head">
                <div>
                  <div class="card-title">科技红利轮动监控</div>
                  <div class="card-path">/rotation/</div>
                </div>
                <span class="badge">A股 · 风格轮动</span>
              </div>
              <p class="card-desc">创业板指（399006）vs 中证红利低波（H30269）相对强弱比值、阈值信号与历史回测跟踪。</p>
              <div class="freshness-box" data-status="rotation">
                <div class="freshness-top">
                  <span class="status-chip"><span class="status-dot"></span>检测中…</span>
                  <span class="freshness-age">--</span>
                </div>
                <div class="freshness-sub"><span>更新：--</span><span>计划：每日 00:00</span></div>
              </div>
              <div class="card-actions">
                <button class="btn btn-primary" onclick="switchTab('rotation')">打开看板</button>
                <a class="btn" href="/rotation/" target="_blank" rel="noopener">新窗口 ↗</a>
                <button class="btn" data-copy="https://invest.yygq.me/rotation/llms.txt">复制 llms.txt</button>
              </div>
            </article>

            <article class="card" data-card="earl">
              <div class="card-head">
                <div>
                  <div class="card-title">EarlETF 图表周刊</div>
                  <div class="card-path">/earl/</div>
                </div>
                <span class="badge">A股 · 20 指标</span>
              </div>
              <p class="card-desc">20 项 A 股估值分位、股债性价比、成交集中度与两融维持担保比例综合看板，内置「五年之锚 v2」独立页。</p>
              <div class="freshness-box" data-status="earl">
                <div class="freshness-top">
                  <span class="status-chip"><span class="status-dot"></span>检测中…</span>
                  <span class="freshness-age">--</span>
                </div>
                <div class="freshness-sub"><span>更新：--</span><span>计划：每日 18:30</span></div>
              </div>
              <div class="card-actions">
                <button class="btn btn-primary" onclick="switchTab('earl')">打开看板</button>
                <a class="btn" href="/earl/anchor_v2" target="_blank" rel="noopener">五年之锚 v2 ↗</a>
                <a class="btn" href="/earl/" target="_blank" rel="noopener">新窗口 ↗</a>
                <button class="btn" data-copy="https://invest.yygq.me/earl/llms.txt">复制 llms.txt</button>
              </div>
            </article>

            <article class="card" data-card="economy">
              <div class="card-head">
                <div>
                  <div class="card-title">美股 / 世界经济温度计</div>
                  <div class="card-path">/economy/</div>
                </div>
                <span class="badge">全球 · 28 面板</span>
              </div>
              <p class="card-desc">覆盖美国 GDP、就业、通胀、国债收益率曲线、信用利差、CAPE 与跨市场资产的 28 面板宏观温度计。</p>
              <div class="freshness-box" data-status="economy">
                <div class="freshness-top">
                  <span class="status-chip"><span class="status-dot"></span>检测中…</span>
                  <span class="freshness-age">--</span>
                </div>
                <div class="freshness-sub"><span>更新：--</span><span>计划：每日 06:30</span></div>
              </div>
              <div class="card-actions">
                <button class="btn btn-primary" onclick="switchTab('economy')">打开看板</button>
                <a class="btn" href="/economy/" target="_blank" rel="noopener">新窗口 ↗</a>
                <button class="btn" data-copy="https://invest.yygq.me/economy/llms.txt">复制 llms.txt</button>
              </div>
            </article>

            <article class="card" data-card="etf-lsi">
              <div class="card-head">
                <div>
                  <div class="card-title">ETF 持仓背离 + 宏观 LSI</div>
                  <div class="card-path">/etf-lsi/</div>
                </div>
                <span class="badge">跨市场 · 流动性</span>
              </div>
              <p class="card-desc">沪深300 / 创业板 / 红利低波三大 ETF 持仓背离监测、美联储流动性压力指数（LSI）与境内资金面/宽度/估值六件套。</p>
              <div class="freshness-box" data-status="etf-lsi">
                <div class="freshness-top">
                  <span class="status-chip"><span class="status-dot"></span>检测中…</span>
                  <span class="freshness-age">--</span>
                </div>
                <div class="freshness-sub"><span>更新：--</span><span>计划：工作日 21:17</span></div>
              </div>
              <div class="card-actions">
                <button class="btn btn-primary" onclick="switchTab('etf-lsi')">打开看板</button>
                <a class="btn" href="/etf-lsi/" target="_blank" rel="noopener">新窗口 ↗</a>
                <button class="btn" data-copy="https://invest.yygq.me/etf-lsi/llms.txt">复制 llms.txt</button>
              </div>
            </article>

            <article class="card" data-card="mcp">
              <div class="card-head">
                <div>
                  <div class="card-title">AI Agent 接入 · MCP &amp; Skills</div>
                  <div class="card-path">/mcp</div>
                </div>
                <span class="badge">Remote MCP · Skills</span>
              </div>
              <p class="card-desc">Streamable HTTP 远程 MCP 服务：免鉴权开放 5 大看板聚合与历史切片工具；Bearer Token 解锁 A 股实时行情与个股查询，配套 3 套投资决策 Skills。</p>
              <div class="freshness-box">
                <div class="freshness-top">
                  <span class="status-chip ok"><span class="status-dot"></span>Public 4 工具 + Personal 2 工具</span>
                  <span class="freshness-age">Streamable HTTP</span>
                </div>
                <div class="freshness-sub"><span>Endpoint：https://invest.yygq.me/mcp</span><span>Skills：invest-mcp</span></div>
              </div>
              <div class="card-actions">
                <button class="btn btn-primary" data-copy="claude mcp add --transport http invest https://invest.yygq.me/mcp">复制接入命令</button>
                <button class="btn" data-copy="https://invest.yygq.me/mcp">复制 MCP URL</button>
                <a class="btn" href="/llms.txt" target="_blank" rel="noopener">全站 llms.txt ↗</a>
                <a class="btn" href="https://github.com/jameszzzqaq/invest-mcp" target="_blank" rel="noopener">Skills 源码 ↗</a>
              </div>
            </article>
          </div>

          <footer class="footer">
            <div>Cloudflare Worker Cron 精准调度 · <a href="/_status.json" target="_blank" rel="noopener">/_status.json</a> · <a href="/llms.txt" target="_blank" rel="noopener">/llms.txt</a> · Remote MCP：<code>/mcp</code> · 数据代理：<code>stock-api.yygq.me</code></div>
            <div>
              源码：<a href="https://github.com/jameszzzqaq/invest-hub" target="_blank" rel="noopener">invest-hub</a> /
              <a href="https://github.com/jameszzzqaq/invest-mcp" target="_blank" rel="noopener">invest-mcp</a> ·
              致谢上游 <a href="https://github.com/wj624" target="_blank" rel="noopener">wj624</a> /
              <a href="https://github.com/wwww1998" target="_blank" rel="noopener">wwww1998</a>
            </div>
          </footer>
        </div>
      </section>

      <section class="frame-host hidden" id="frameHost" aria-label="看板内容"></section>
    </main>
  </div>

  <div class="toast" id="toast">已复制链接</div>

  <script>
    const TABS = {
      "etf-flow": { url: "/etf-flow/", title: "国家队 ETF 资金流" },
      "rotation": { url: "/rotation/", title: "科技红利轮动监控" },
      "earl":     { url: "/earl/",     title: "EarlETF 图表周刊" },
      "economy":  { url: "/economy/",  title: "美股 / 世界经济温度计" },
      "etf-lsi":  { url: "/etf-lsi/",  title: "ETF 持仓背离 + 宏观 LSI" }
    };

    const STATUS_LABELS = {
      ok: "数据正常",
      warn: "轻微延迟",
      stale: "已过期",
      unknown: "状态未知"
    };

    const frames = {};
    let currentTab = "overview";
    const overviewPane = document.getElementById("overviewPane");
    const frameHost = document.getElementById("frameHost");
    const topActions = document.getElementById("topActions");
    const openNewBtn = document.getElementById("openNewBtn");
    const reloadBtn = document.getElementById("reloadBtn");
    const refreshStatusBtn = document.getElementById("refreshStatusBtn");
    const overallDot = document.getElementById("overallDot");
    const overallText = document.getElementById("overallText");
    const toastEl = document.getElementById("toast");
    let toastTimer = null;

    function showToast(msg) {
      toastEl.textContent = msg;
      toastEl.classList.add("show");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2000);
    }

    function formatAge(hours) {
      if (typeof hours !== "number" || !isFinite(hours)) return "--";
      if (hours < 1) return Math.max(1, Math.round(hours * 60)) + " 分钟前";
      if (hours < 48) return hours.toFixed(1).replace(/\\.0$/, "") + " 小时前";
      const days = Math.floor(hours / 24);
      const rem = Math.round(hours - days * 24);
      return rem > 0 ? days + " 天 " + rem + " 小时前" : days + " 天前";
    }

    function freshnessElement(tag, className, text) {
      const el = document.createElement(tag);
      if (className) el.className = className;
      if (text) el.textContent = text;
      return el;
    }

    function renderFreshness(data) {
      const dashes = (data && data.dashboards) || {};
      let okCount = 0;
      let warnCount = 0;
      let staleCount = 0;
      const keys = Object.keys(TABS);

      for (const key of keys) {
        const info = dashes[key] || { status: "unknown" };
        const st = ["ok", "warn", "stale", "unknown"].includes(info.status) ? info.status : "unknown";
        if (st === "ok") okCount++;
        else if (st === "warn") warnCount++;
        else if (st === "stale") staleCount++;

        const dot = document.querySelector('[data-dot="' + key + '"]');
        if (dot) {
          dot.className = "tab-dot " + st;
          const tip = STATUS_LABELS[st] + (info.updated ? " · 更新于 " + info.updated + " (BJ)" : "");
          dot.title = tip;
          if (dot.parentElement) dot.parentElement.title = tip;
        }

        const box = document.querySelector('[data-status="' + key + '"]');
        if (box) {
          const updatedStr = info.updated ? info.updated + " (BJ)" : "未知";
          const asofStr = info.asof ? " · 行情日 " + info.asof : "";
          const ageStr = formatAge(info.age_hours);
          const schedStr = info.schedule || "--";
          const top = freshnessElement("div", "freshness-top");
          const chip = freshnessElement("span", "status-chip " + st, STATUS_LABELS[st]);
          chip.prepend(freshnessElement("span", "status-dot"));
          top.append(chip, freshnessElement("span", "freshness-age", ageStr));

          const sub = freshnessElement("div", "freshness-sub");
          sub.append(
            freshnessElement("span", "", "更新：" + updatedStr + asofStr),
            freshnessElement("span", "", "计划：" + schedStr)
          );
          box.replaceChildren(top, sub);
        }
      }

      const overallState = staleCount > 0 ? "stale" : (warnCount > 0 ? "warn" : (okCount === keys.length ? "ok" : "warn"));
      overallDot.className = "pill-dot " + overallState;
      const checked = (data && data.checked_at) ? " · " + data.checked_at.slice(11, 16) + " BJ" : "";
      overallText.textContent = okCount + "/" + keys.length + " 看板正常" + checked;
    }

    async function loadStatus(nocache = false) {
      refreshStatusBtn.disabled = true;
      const prevLabel = refreshStatusBtn.textContent;
      refreshStatusBtn.textContent = "检测中…";
      try {
        const url = nocache ? "/_status.json?nocache=1&t=" + Date.now() : "/_status.json";
        const resp = await fetch(url, { cache: nocache ? "no-store" : "default" });
        if (!resp.ok) throw new Error("HTTP " + resp.status);
        const data = await resp.json();
        renderFreshness(data);
        if (nocache) showToast("状态已刷新");
      } catch (e) {
        overallDot.className = "pill-dot unknown";
        overallText.textContent = "状态检测暂不可用";
      } finally {
        refreshStatusBtn.disabled = false;
        refreshStatusBtn.textContent = prevLabel;
      }
    }

    function switchTab(id, updateHash = true) {
      if (id !== "overview" && !TABS[id]) id = "overview";
      currentTab = id;

      document.querySelectorAll(".tab-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.tab === id);
      });

      if (id === "overview") {
        overviewPane.classList.remove("hidden");
        frameHost.classList.add("hidden");
        topActions.classList.add("hidden");
        document.title = "投资监测看板中心 · Invest Hub";
      } else {
        const meta = TABS[id];
        overviewPane.classList.add("hidden");
        frameHost.classList.remove("hidden");
        topActions.classList.remove("hidden");
        openNewBtn.href = meta.url;
        document.title = meta.title + " · Invest Hub";

        if (!frames[id]) {
          const iframe = document.createElement("iframe");
          iframe.className = "dash-frame";
          iframe.src = meta.url;
          iframe.title = meta.title;
          iframe.loading = "eager";
          frameHost.appendChild(iframe);
          frames[id] = iframe;
        }
        Object.entries(frames).forEach(([k, el]) => {
          el.classList.toggle("active", k === id);
        });
      }

      if (updateHash) {
        const nextHash = id === "overview" ? "" : "#" + id;
        if (location.hash !== nextHash) {
          history.replaceState(null, "", nextHash || "/");
        }
      }
    }

    document.getElementById("tabBar").addEventListener("click", (e) => {
      const btn = e.target.closest(".tab-btn");
      if (btn) switchTab(btn.dataset.tab);
    });

    reloadBtn.addEventListener("click", () => {
      const el = frames[currentTab];
      if (el) el.src = TABS[currentTab].url;
    });

    refreshStatusBtn.addEventListener("click", () => loadStatus(true));

    document.querySelectorAll("[data-copy]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const text = btn.getAttribute("data-copy");
        try {
          await navigator.clipboard.writeText(text);
        } catch (_) {
          const ta = document.createElement("textarea");
          ta.value = text;
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          document.body.removeChild(ta);
        }
        const orig = btn.textContent;
        btn.textContent = "已复制 ✓";
        btn.classList.add("btn-copied");
        showToast("已复制 " + text);
        setTimeout(() => {
          btn.textContent = orig;
          btn.classList.remove("btn-copied");
        }, 1600);
      });
    });

    function syncFromHash() {
      const h = (location.hash || "").replace(/^#/, "").trim();
      switchTab(TABS[h] ? h : "overview", false);
    }

    window.addEventListener("hashchange", syncFromHash);
    syncFromHash();
    loadStatus(false);
  </script>
</body>
</html>`;

// ── Time & Freshness Helpers ────────────────────────────────────────────────

function formatBjTimestamp(ms) {
  const d = new Date(ms + BJ_OFFSET_MS);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
}

function parseBjTimestamp(raw) {
  if (!raw) return null;
  const m = String(raw).trim().match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/);
  if (!m) return null;
  const [, y, mo, d, h, mi, s] = m;
  const utcMs = Date.UTC(+y, +mo - 1, +d, +h, +mi, +(s || 0)) - BJ_OFFSET_MS;
  if (!Number.isFinite(utcMs)) return null;
  return {
    ms: utcMs,
    formatted: `${y}-${mo}-${d} ${h}:${mi}`,
  };
}

// Find the N most recent past weekday (Mon-Fri Beijing time) scheduled run timestamps <= nowMs
function recentWeekdaySlotsMs(nowMs, bjHour, bjMin, count = 2) {
  const bjNow = new Date(nowMs + BJ_OFFSET_MS);
  const y = bjNow.getUTCFullYear();
  const mo = bjNow.getUTCMonth();
  const d = bjNow.getUTCDate();
  const slots = [];

  for (let offset = 0; offset <= 14 && slots.length < count; offset++) {
    const slotMs = Date.UTC(y, mo, d - offset, bjHour, bjMin, 0) - BJ_OFFSET_MS;
    if (slotMs > nowMs) continue;
    const bjDay = new Date(slotMs + BJ_OFFSET_MS).getUTCDay(); // 0=Sun .. 6=Sat
    if (bjDay >= 1 && bjDay <= 5) {
      slots.push(slotMs);
    }
  }
  return slots;
}

function evaluateFreshness(meta, updatedMs, nowMs) {
  if (updatedMs == null) {
    return { age_hours: null, status: "unknown" };
  }
  const ageHours = Math.max(0, +((nowMs - updatedMs) / HOUR_MS).toFixed(2));

  if (meta.mode === "daily") {
    const status = ageHours <= 26 ? "ok" : (ageHours <= 36 ? "warn" : "stale");
    return { age_hours: ageHours, status };
  }

  // Weekday-only schedule (Mon-Fri Beijing time):
  // Compare against the most recent past scheduled weekday run slot (and previous slot for grace window).
  const [lastSlotMs, prevSlotMs] = recentWeekdaySlotsMs(nowMs, meta.bjHour, meta.bjMin, 2);
  const earlyToleranceMs = 30 * MINUTE_MS;

  if (lastSlotMs == null) {
    return { age_hours: ageHours, status: "unknown" };
  }

  // Updated at or after the most recent scheduled weekday slot -> fresh (stays "ok" all weekend!)
  if (updatedMs >= lastSlotMs - earlyToleranceMs) {
    return { age_hours: ageHours, status: "ok", expected_slot: formatBjTimestamp(lastSlotMs) };
  }

  const hoursSinceLastSlot = (nowMs - lastSlotMs) / HOUR_MS;
  const metPrevSlot = prevSlotMs == null || updatedMs >= prevSlotMs - earlyToleranceMs;

  // Within 2h grace window after the latest expected slot (while workflow runs),
  // keep "ok" as long as the previous weekday slot wasn't already missed.
  if (hoursSinceLastSlot <= 2 && metPrevSlot) {
    return { age_hours: ageHours, status: "ok", expected_slot: formatBjTimestamp(lastSlotMs) };
  }

  const overdueFromMs = metPrevSlot ? lastSlotMs : prevSlotMs;
  const overdueHours = (nowMs - overdueFromMs) / HOUR_MS;
  const status = overdueHours <= 14 ? "warn" : "stale";
  return { age_hours: ageHours, status, expected_slot: formatBjTimestamp(lastSlotMs) };
}

async function fetchTextWithTimeout(url, timeoutMs = 8000, bypassCache = false) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const opts = {
      signal: ctrl.signal,
      headers: { "User-Agent": "invest-hub-status/1.0" },
    };
    if (bypassCache) opts.cache = "no-store";
    const resp = await fetch(url, opts);
    const contentType = resp.headers.get("content-type") || "";
    const text = await resp.text();
    return { ok: resp.ok, status: resp.status, contentType, text };
  } finally {
    clearTimeout(timer);
  }
}

async function probeVersionTxt(origin, bypassCache) {
  const res = await fetchTextWithTimeout(`${origin}/version.txt`, 8000, bypassCache);
  if (!res.ok) return { parsed: null, htmlFallbackText: null };
  // Guard against Cloudflare Pages SPA fallback returning index.html with HTTP 200
  if (/text\/html/i.test(res.contentType) || /<!doctype html|<html\b/i.test(res.text.slice(0, 200))) {
    return { parsed: null, htmlFallbackText: res.text };
  }
  const firstLine = res.text.trim().split(/\r?\n/)[0].trim();
  const parsed = parseBjTimestamp(firstLine);
  return { parsed, htmlFallbackText: null };
}

async function probeLatestJson(origin, bypassCache) {
  const res = await fetchTextWithTimeout(`${origin}/latest.json`, 8000, bypassCache);
  if (!res.ok || /text\/html/i.test(res.contentType)) return null;
  try {
    const j = JSON.parse(res.text);
    const parsed = parseBjTimestamp(j.updated || j.generated);
    const asof = typeof j.asof === "string" && /^\d{4}-\d{2}-\d{2}$/.test(j.asof) ? j.asof : null;
    return { parsed, asof };
  } catch (_) {
    return null;
  }
}

async function probeDashboardStatus(key, nowMs, bypassCache) {
  const meta = DASHBOARD_META[key];
  const origin = ROUTES[key];
  let parsed = null;
  let asof = null;
  let source = null;
  let error = null;

  try {
    if (key === "etf-flow") {
      const r = await probeLatestJson(origin, bypassCache);
      if (r && r.parsed) {
        parsed = r.parsed;
        asof = r.asof;
        source = "/latest.json";
      }
    } else if (key === "rotation") {
      const v = await probeVersionTxt(origin, bypassCache);
      if (v.parsed) {
        parsed = v.parsed;
        source = "/version.txt";
      } else {
        // Fallback: extract "更新于 YYYY-MM-DD HH:MM" from HTML (reuse SPA fallback response if already fetched)
        const html = v.htmlFallbackText || (await fetchTextWithTimeout(`${origin}/`, 10000, bypassCache)).text;
        const m = html && html.match(/更新于\s*(\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2})/);
        if (m) {
          parsed = parseBjTimestamp(m[1]);
          source = "/ (html)";
        }
      }
    } else if (key === "earl" || key === "economy") {
      const v = await probeVersionTxt(origin, bypassCache);
      if (v.parsed) {
        parsed = v.parsed;
        source = "/version.txt";
      } else {
        const r = await probeLatestJson(origin, bypassCache);
        if (r && r.parsed) {
          parsed = r.parsed;
          asof = r.asof;
          source = "/latest.json";
        }
      }
    } else if (key === "etf-lsi") {
      const res = await fetchTextWithTimeout(`${origin}/llms.txt`, 8000, bypassCache);
      if (res.ok && !/text\/html/i.test(res.contentType)) {
        const head = res.text.slice(0, 1200);
        const mUpd = head.match(/看板数据生成时间[：:]\s*\*{0,2}(\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2})\*{0,2}/);
        const mAsof = head.match(/最新行情日[：:]\s*\*{0,2}(\d{4}-\d{2}-\d{2})\*{0,2}/);
        if (mUpd) {
          parsed = parseBjTimestamp(mUpd[1]);
          source = "/llms.txt";
        }
        if (mAsof) asof = mAsof[1];
      }
    }
  } catch (e) {
    error = String((e && e.message) || e);
  }

  const evalRes = evaluateFreshness(meta, parsed ? parsed.ms : null, nowMs);
  const entry = {
    name: meta.name,
    schedule: meta.schedule,
    mode: meta.mode,
    updated: parsed ? parsed.formatted : null,
    asof: asof || null,
    age_hours: evalRes.age_hours,
    status: evalRes.status,
    source: source || null,
  };
  if (evalRes.expected_slot) entry.expected_slot = evalRes.expected_slot;
  if (error) entry.error = error;
  return entry;
}

const REFRESH_COOLDOWN_MS = 20_000;
let statusInFlight = null;
let lastRefresh = null;

async function probeStatus(nowMs, bypassCache) {
  const keys = Object.keys(DASHBOARD_META);

  const results = await Promise.all(keys.map((k) => probeDashboardStatus(k, nowMs, bypassCache)));
  const dashboards = {};
  for (let i = 0; i < keys.length; i++) {
    dashboards[keys[i]] = results[i];
  }

  const payload = {
    checked_at: formatBjTimestamp(nowMs),
    checked_at_utc: new Date(nowMs).toISOString(),
    dashboards,
  };

  return JSON.stringify(payload, null, 2);
}

// Share only serialized data within an isolate. Each caller needs its own
// response body and Cache-Control, even when joining another request's probe.
function statusBody(bypassCache, ctx) {
  if (statusInFlight) return statusInFlight;
  const nowMs = Date.now();
  if (lastRefresh && nowMs < lastRefresh.expiresAt) return lastRefresh.body;

  statusInFlight = probeStatus(nowMs, bypassCache)
    .then(body => {
      if (bypassCache) lastRefresh = { body, expiresAt: Date.now() + REFRESH_COOLDOWN_MS };
      return body;
    })
    .finally(() => { statusInFlight = null; });
  // Finish the shared probe even if the initiating client disconnects.
  ctx?.waitUntil(statusInFlight);
  return statusInFlight;
}

async function handleStatus(url, ctx) {
  const bypassCache = url.searchParams.get("nocache") === "1";
  return respond(await statusBody(bypassCache, ctx), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": bypassCache ? "no-store" : "public, max-age=60",
      "Access-Control-Allow-Origin": "*",
    },
  });
}

// ── Cron Dispatch Helpers ───────────────────────────────────────────────────

function selectCronTargets(cron, scheduledTimeMs) {
  const dt = new Date(scheduledTimeMs);
  const utcHour = dt.getUTCHours();
  const utcDay = dt.getUTCDay(); // 0=Sun, 1=Mon, ..., 5=Fri, 6=Sat
  const isWeekday = utcDay >= 1 && utcDay <= 5;
  const targets = [];

  if (cron === "30 10,22 * * *") {
    if (utcHour === 10) {
      targets.push({ repo: "earl-etf-dashboard", workflow: "update.yml" });
    } else if (utcHour === 22) {
      targets.push({ repo: "us-world-economy-dashboard", workflow: "update.yml" });
    }
  } else if (cron === "0 15,16 * * *") {
    if (utcHour === 15 && isWeekday) {
      targets.push({ repo: "national-team-etf-flow", workflow: "daily-refresh.yml" });
    } else if (utcHour === 16) {
      targets.push({ repo: "rotation-monitor", workflow: "daily_update.yml" });
    }
  } else if (cron === "17 13 * * MON-FRI") {
    if (utcHour === 13 && isWeekday) {
      targets.push({ repo: "etf-lsi", workflow: "daily.yml" });
    }
  }

  return targets;
}

async function dispatchWorkflow(repo, workflow, token) {
  const apiUrl = `https://api.github.com/repos/${GH_OWNER}/${repo}/actions/workflows/${workflow}/dispatches`;
  const resp = await fetch(apiUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
      "User-Agent": "invest-hub-cron",
    },
    body: JSON.stringify({ ref: "main" }),
  });

  if (resp.status !== 204) {
    const body = await resp.text().catch(() => "");
    const msg = `dispatch failed: ${GH_OWNER}/${repo}/${workflow} -> HTTP ${resp.status} ${body.slice(0, 300)}`;
    console.error(msg);
    throw new Error(msg);
  }
  console.log(`dispatch ok: ${GH_OWNER}/${repo}/${workflow} -> HTTP 204`);
}

// ── Reverse Proxy Helpers ───────────────────────────────────────────────────

function rewriteLocation(loc, prefix, origin) {
  if (!loc) return loc;
  const trimmed = loc.trim();
  const prefixBase = `/${prefix}`;

  // Rewrite absolute redirects pointing back to the upstream Pages origin
  if (trimmed === origin || trimmed.startsWith(origin + "/") || trimmed.startsWith(origin + "?")) {
    const tail = trimmed.slice(origin.length);
    if (!tail || tail.startsWith("?")) return `${prefixBase}/${tail}`;
    if (tail === prefixBase || tail.startsWith(`${prefixBase}/`)) return tail;
    return `${prefixBase}${tail}`;
  }

  // Rewrite root-relative redirects (e.g., Cloudflare Pages /anchor_v2.html -> 308 /anchor_v2)
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    if (trimmed === prefixBase || trimmed.startsWith(`${prefixBase}/`)) return trimmed;
    return `${prefixBase}${trimmed}`;
  }

  return trimmed;
}

function sameOriginCsp(csp) {
  // Multiple CSP headers are combined into a comma-separated list of policies.
  return (csp || "").split(",").map(policy => {
    const directives = policy.split(";")
      .map(part => part.trim())
      .filter(part => part && !/^frame-ancestors(?:\s|$)/i.test(part));
    directives.push("frame-ancestors 'self'");
    return directives.join("; ");
  }).join(", ");
}

function respond(body, init, { dashboard = false } = {}) {
  const response = new Response(body, init);
  const headers = response.headers;
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

  const html = /^text\/html\b/i.test(headers.get("Content-Type") || "");
  if (dashboard || html) {
    headers.set("X-Frame-Options", "SAMEORIGIN");
    headers.set("Content-Security-Policy", sameOriginCsp(headers.get("Content-Security-Policy")));
  }
  if (html && !dashboard) {
    headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  }
  return response;
}

// ── Worker Entrypoint ───────────────────────────────────────────────────────

export default {
  async scheduled(controller, env, ctx) {
    if (!env || !env.GH_DISPATCH_TOKEN) {
      throw new Error("Missing GH_DISPATCH_TOKEN secret in invest-hub Worker");
    }
    const scheduledMs = controller.scheduledTime || Date.now();
    const targets = selectCronTargets(controller.cron, scheduledMs);
    if (!targets.length) {
      console.log(`cron "${controller.cron}" at ${new Date(scheduledMs).toISOString()}: no targets for this UTC slot`);
      return;
    }

    const run = (async () => {
      const errors = [];
      for (const t of targets) {
        try {
          await dispatchWorkflow(t.repo, t.workflow, env.GH_DISPATCH_TOKEN);
        } catch (e) {
          errors.push(e);
        }
      }
      if (errors.length) {
        throw new Error(errors.map((e) => e.message).join("; "));
      }
    })();

    ctx.waitUntil(run);
    await run;
  },

  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const { pathname, search } = url;

    // Hub root, live freshness endpoint & PWA assets
    if (pathname === "/" || pathname === "/index.html") {
      return respond(HUB_HTML, {
        status: 200,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "public, max-age=300",
        },
      });
    }
    if (pathname === "/_status.json") {
      return handleStatus(url, ctx);
    }
    if (pathname === "/llms.txt") {
      return respond(LLMS_INDEX_TXT, {
        status: 200,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "public, max-age=300",
          "Access-Control-Allow-Origin": "*",
        },
      });
    }
    if (pathname === "/manifest.json") {
      return respond(MANIFEST_JSON, {
        status: 200,
        headers: {
          "Content-Type": "application/manifest+json; charset=utf-8",
          "Cache-Control": "public, max-age=3600",
        },
      });
    }
    if (pathname === "/icon.svg" || pathname === "/favicon.ico") {
      return respond(ICON_SVG, {
        status: 200,
        headers: {
          "Content-Type": "image/svg+xml; charset=utf-8",
          "Cache-Control": "public, max-age=86400",
        },
      });
    }

    // Path-based reverse proxy for the 5 dashboards
    const match = pathname.match(/^\/([a-z0-9-]+)(\/.*)?$/);
    if (match && Object.hasOwn(ROUTES, match[1])) {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return respond("Method Not Allowed", {
          status: 405,
          headers: { Allow: "GET, HEAD" },
        });
      }

      const prefix = match[1];
      const rest = match[2];
      const origin = ROUTES[prefix];

      // Exact prefix without trailing slash -> 301 to /<prefix>/ (preserving query string)
      if (!rest) {
        return respond(null, {
          status: 301,
          headers: {
            Location: `/${prefix}/${search}`,
            "Cache-Control": "public, max-age=3600",
          },
        });
      }

      const upstreamUrl = `${origin}${rest}${search}`;
      const reqHeaders = new Headers();
      for (const h of [
        "accept",
        "accept-language",
        "cache-control",
        "if-none-match",
        "if-modified-since",
        "range",
        "user-agent",
      ]) {
        const val = request.headers.get(h);
        if (val) reqHeaders.set(h, val);
      }

      const upstreamResp = await fetch(upstreamUrl, {
        method: request.method,
        headers: reqHeaders,
        redirect: "manual",
      });

      const respHeaders = new Headers(upstreamResp.headers);

      // Rewrite 3xx Location headers so redirects never escape /<prefix>/
      if (upstreamResp.status >= 300 && upstreamResp.status < 400 && respHeaders.has("Location")) {
        const rewritten = rewriteLocation(respHeaders.get("Location"), prefix, origin);
        respHeaders.set("Location", rewritten);
      }

      return respond(upstreamResp.body, {
        status: upstreamResp.status,
        statusText: upstreamResp.statusText,
        headers: respHeaders,
      }, { dashboard: true });
    }

    return respond(
      `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8"><title>404 · Invest Hub</title></head><body style="font-family:sans-serif;background:#0b1120;color:#f1f5f9;display:flex;align-items:center;justify-content:center;height:100vh;margin:0"><div style="text-align:center"><h1>404</h1><p style="color:#94a3b8">页面不存在</p><p><a href="/" style="color:#38bdf8">返回投资监测看板中心</a></p></div></body></html>`,
      {
        status: 404,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store",
        },
      }
    );
  },
};
