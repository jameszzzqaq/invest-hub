// invest-hub — Unified Aggregation Hub & Path Reverse Proxy for invest.yygq.me

const ROUTES = {
  "etf-flow": "https://national-team-etf-flow.pages.dev",
  "rotation": "https://rotation-monitor-azr.pages.dev",
  "earl":     "https://earl-etf-dashboard.pages.dev",
  "economy":  "https://us-world-economy-dashboard.pages.dev",
  "etf-lsi":  "https://etf-lsi-6df.pages.dev",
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
    .pill-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--accent-2);
      box-shadow: 0 0 8px var(--accent-2);
    }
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
    .card-meta {
      font-size: 12px;
      color: var(--muted);
      display: flex;
      align-items: center;
      gap: 6px;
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
        <button class="tab-btn" data-tab="etf-flow">国家队 ETF</button>
        <button class="tab-btn" data-tab="rotation">科技红轮动</button>
        <button class="tab-btn" data-tab="earl">EarlETF</button>
        <button class="tab-btn" data-tab="economy">美股与世界经济</button>
        <button class="tab-btn" data-tab="etf-lsi">ETF + LSI</button>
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
            <div class="pill"><span class="pill-dot"></span>统一托管于 invest.yygq.me</div>
          </div>

          <div class="grid">
            <article class="card">
              <div class="card-head">
                <div>
                  <div class="card-title">国家队 ETF 资金流</div>
                  <div class="card-path">/etf-flow/</div>
                </div>
                <span class="badge">A股 · 资金面</span>
              </div>
              <p class="card-desc">中央汇金 / 国家队核心宽基 ETF 每日份额变化与净买入卖出估算报表，追踪护盘与减持节奏。</p>
              <div class="card-meta">🕒 更新频率：工作日 23:00（北京时间）</div>
              <div class="card-actions">
                <button class="btn btn-primary" onclick="switchTab('etf-flow')">打开看板</button>
                <a class="btn" href="/etf-flow/" target="_blank" rel="noopener">新窗口 ↗</a>
                <button class="btn" data-copy="https://invest.yygq.me/etf-flow/llms.txt">复制 llms.txt</button>
              </div>
            </article>

            <article class="card">
              <div class="card-head">
                <div>
                  <div class="card-title">科技红利轮动监控</div>
                  <div class="card-path">/rotation/</div>
                </div>
                <span class="badge">A股 · 风格轮动</span>
              </div>
              <p class="card-desc">创业板指（399006）vs 中证红利低波（H30269）相对强弱比值、阈值信号与历史回测跟踪。</p>
              <div class="card-meta">🕒 更新频率：每日 00:00 + 工作日收盘看门狗</div>
              <div class="card-actions">
                <button class="btn btn-primary" onclick="switchTab('rotation')">打开看板</button>
                <a class="btn" href="/rotation/" target="_blank" rel="noopener">新窗口 ↗</a>
              </div>
            </article>

            <article class="card">
              <div class="card-head">
                <div>
                  <div class="card-title">EarlETF 图表周刊</div>
                  <div class="card-path">/earl/</div>
                </div>
                <span class="badge">A股 · 20 指标</span>
              </div>
              <p class="card-desc">20 项 A 股估值分位、股债性价比、成交集中度与两融维持担保比例综合看板，内置「五年之锚 v2」独立页。</p>
              <div class="card-meta">🕒 更新频率：每日 18:30（北京时间）</div>
              <div class="card-actions">
                <button class="btn btn-primary" onclick="switchTab('earl')">打开看板</button>
                <a class="btn" href="/earl/anchor_v2" target="_blank" rel="noopener">五年之锚 v2 ↗</a>
                <a class="btn" href="/earl/" target="_blank" rel="noopener">新窗口 ↗</a>
                <button class="btn" data-copy="https://invest.yygq.me/earl/llms.txt">复制 llms.txt</button>
              </div>
            </article>

            <article class="card">
              <div class="card-head">
                <div>
                  <div class="card-title">美股 / 世界经济温度计</div>
                  <div class="card-path">/economy/</div>
                </div>
                <span class="badge">全球 · 28 面板</span>
              </div>
              <p class="card-desc">覆盖美国 GDP、就业、通胀、国债收益率曲线、信用利差、CAPE 与跨市场资产的 28 面板宏观温度计。</p>
              <div class="card-meta">🕒 更新频率：每日 06:30（北京时间，美股收盘后）</div>
              <div class="card-actions">
                <button class="btn btn-primary" onclick="switchTab('economy')">打开看板</button>
                <a class="btn" href="/economy/" target="_blank" rel="noopener">新窗口 ↗</a>
                <button class="btn" data-copy="https://invest.yygq.me/economy/llms.txt">复制 llms.txt</button>
              </div>
            </article>

            <article class="card">
              <div class="card-head">
                <div>
                  <div class="card-title">ETF 持仓背离 + 宏观 LSI</div>
                  <div class="card-path">/etf-lsi/</div>
                </div>
                <span class="badge">跨市场 · 流动性</span>
              </div>
              <p class="card-desc">沪深300 / 创业板 / 红利低波三大 ETF 持仓背离监测、美联储流动性压力指数（LSI）与境内资金面/宽度/估值六件套。</p>
              <div class="card-meta">🕒 更新频率：工作日 21:17（北京时间）</div>
              <div class="card-actions">
                <button class="btn btn-primary" onclick="switchTab('etf-lsi')">打开看板</button>
                <a class="btn" href="/etf-lsi/" target="_blank" rel="noopener">新窗口 ↗</a>
                <button class="btn" data-copy="https://invest.yygq.me/etf-lsi/llms.txt">复制 llms.txt</button>
              </div>
            </article>
          </div>

          <footer class="footer">
            <div>移动端可点击浏览器「添加到主屏幕」作为 PWA 使用 · 共享数据代理：<code>stock-api.yygq.me</code></div>
            <div>
              源码：<a href="https://github.com/jameszzzqaq/invest-hub" target="_blank" rel="noopener">jameszzzqaq/invest-hub</a> ·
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

    const frames = {};
    let currentTab = "overview";
    const overviewPane = document.getElementById("overviewPane");
    const frameHost = document.getElementById("frameHost");
    const topActions = document.getElementById("topActions");
    const openNewBtn = document.getElementById("openNewBtn");
    const reloadBtn = document.getElementById("reloadBtn");
    const toastEl = document.getElementById("toast");
    let toastTimer = null;

    function showToast(msg) {
      toastEl.textContent = msg;
      toastEl.classList.add("show");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2000);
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
  </script>
</body>
</html>`;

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

function stripFrameAncestors(csp) {
  if (!csp) return csp;
  const parts = csp
    .split(";")
    .map((p) => p.trim())
    .filter((p) => p && !/^frame-ancestors\b/i.test(p));
  return parts.join("; ");
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const { pathname, search } = url;

    // Hub root & PWA assets
    if (pathname === "/" || pathname === "/index.html") {
      return new Response(HUB_HTML, {
        status: 200,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "public, max-age=300",
        },
      });
    }
    if (pathname === "/manifest.json") {
      return new Response(MANIFEST_JSON, {
        status: 200,
        headers: {
          "Content-Type": "application/manifest+json; charset=utf-8",
          "Cache-Control": "public, max-age=3600",
        },
      });
    }
    if (pathname === "/icon.svg" || pathname === "/favicon.ico") {
      return new Response(ICON_SVG, {
        status: 200,
        headers: {
          "Content-Type": "image/svg+xml; charset=utf-8",
          "Cache-Control": "public, max-age=86400",
        },
      });
    }

    // Path-based reverse proxy for the 5 dashboards
    const match = pathname.match(/^\/([a-z0-9-]+)(\/.*)?$/);
    if (match && ROUTES[match[1]]) {
      const prefix = match[1];
      const rest = match[2];
      const origin = ROUTES[prefix];

      // Exact prefix without trailing slash -> 301 to /<prefix>/ (preserving query string)
      if (!rest) {
        return new Response(null, {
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

      // Allow same-origin Hub iframe embedding
      respHeaders.delete("X-Frame-Options");
      if (respHeaders.has("Content-Security-Policy")) {
        const cleaned = stripFrameAncestors(respHeaders.get("Content-Security-Policy"));
        if (cleaned) respHeaders.set("Content-Security-Policy", cleaned);
        else respHeaders.delete("Content-Security-Policy");
      }

      return new Response(upstreamResp.body, {
        status: upstreamResp.status,
        statusText: upstreamResp.statusText,
        headers: respHeaders,
      });
    }

    return new Response(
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
