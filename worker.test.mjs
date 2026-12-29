import assert from "node:assert/strict";
import test from "node:test";
import { Script } from "node:vm";
import worker from "./worker.js";

const dashboards = ["etf-flow", "rotation", "earl", "economy", "etf-lsi"];
const request = (path, method = "GET") =>
  worker.fetch(new Request("https://invest.yygq.me" + path, { method }));

function checkBaseline({ headers }) {
  assert.equal(headers.get("X-Content-Type-Options"), "nosniff");
  assert.equal(headers.get("Referrer-Policy"), "strict-origin-when-cross-origin");
}

function checkFraming(response, csp = "frame-ancestors 'self'") {
  checkBaseline(response);
  assert.equal(response.headers.get("X-Frame-Options"), "SAMEORIGIN");
  assert.equal(response.headers.get("Content-Security-Policy"), csp);
}

test("Hub HTML, 404 and static resources have the required security headers", async () => {
  for (const path of ["/", "/index.html", "/missing"]) {
    const res = await request(path);
    assert.equal(res.status, path === "/missing" ? 404 : 200);
    checkFraming(res);
    assert.equal(res.headers.get("Permissions-Policy"), "camera=(), microphone=(), geolocation=()");
  }
  for (const path of ["/llms.txt", "/manifest.json", "/icon.svg", "/favicon.ico"]) {
    checkBaseline(await request(path));
  }
});

test("Hub script compiles and dashboard tabs use same-origin iframe URLs", async () => {
  const html = await (await request("/")).text();
  const scripts = Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g), m => m[1]);
  assert.equal(scripts.length, 1);
  new Script(scripts[0]);
  assert.doesNotMatch(scripts[0], /\.innerHTML\b/);
  for (const key of dashboards) assert.ok(scripts[0].includes('url: "/' + key + '/"'));
});

test("all dashboard proxies restrict framing, including HEAD and asset responses", async t => {
  const upstream = t.mock.method(globalThis, "fetch", async (url, { method }) =>
    new Response(method === "HEAD" ? null : "ok", {
      headers: { "Content-Type": url.endsWith("/") ? "text/html" : "application/json" },
    }));
  for (const key of dashboards) {
    const res = await request('/' + key + '/');
    checkFraming(res);
    assert.equal(await res.text(), "ok");
    const head = await request('/' + key + '/latest.json', "HEAD");
    checkFraming(head);
    assert.equal(head.body, null);
    assert.equal(upstream.mock.calls.at(-1).arguments[1].method, "HEAD");
  }
});

test("replace all upstream ancestor restrictions and preserve separate CSP policies and redirects", async t => {
  t.mock.method(globalThis, "fetch", async () => new Response(null, {
    status: 308,
    headers: {
      Location: "/anchor_v2",
      "X-Frame-Options": "DENY",
      "Content-Security-Policy": "FRAME-ANCESTORS 'none'; default-src 'self'; frame-ancestors *, script-src 'none'; frame-ancestors https://example.org",
      "Referrer-Policy": "unsafe-url",
    },
  }));
  const res = await request("/earl/anchor_v2.html");
  assert.equal(res.status, 308);
  assert.equal(res.headers.get("Location"), "/earl/anchor_v2");
  checkFraming(res, "default-src 'self'; frame-ancestors 'self', script-src 'none'; frame-ancestors 'self'");
});

test("unsupported methods fail before redirect or fetch", async t => {
  const upstream = t.mock.method(globalThis, "fetch", async () => new Response());
  for (const path of ["/earl", "/earl/", "/rotation/data.json"]) {
    for (const method of ["POST", "PUT", "PATCH", "DELETE", "OPTIONS"]) {
      const res = await request(path, method);
      assert.equal(res.status, 405);
      assert.equal(res.headers.get("Allow"), "GET, HEAD");
      checkBaseline(res);
    }
  }
  const redirect = await request("/earl?a=1");
  assert.equal(redirect.status, 301);
  assert.equal(redirect.headers.get("Location"), "/earl/?a=1");
  checkBaseline(redirect);
  assert.equal(upstream.mock.callCount(), 0);
});

test("status requests share one probe batch, with a 20s cooldown on manual refreshes", async t => {
  let now = Date.parse("2026-12-29T12:00:00Z");
  t.mock.method(Date, "now", () => now);
  const upstream = t.mock.method(globalThis, "fetch", async url => {
    if (url.endsWith("/latest.json")) return Response.json({ updated: "2026-12-29 19:00" });
    if (url.endsWith("/llms.txt")) return new Response("看板数据生成时间：2026-12-29 19:00");
    return new Response("2026-12-29 19:00");
  });
  const status = "/_status.json";
  const refresh = i => request(status + "?nocache=1&t=" + i);
  const initial = await Promise.all([request(status), request(status)]);
  assert.equal(upstream.mock.callCount(), 5);
  assert.equal(initial[0].headers.get("Cache-Control"), "public, max-age=60");

  now += 1000;
  const batch = await Promise.all([...Array.from({ length: 10 }, (_, i) => refresh(i)), request(status)]);
  assert.equal(upstream.mock.callCount(), 10);
  for (const call of upstream.mock.calls.slice(5)) assert.equal(call.arguments[1].cache, "no-store");
  const normal = batch.pop();
  assert.equal(normal.headers.get("Cache-Control"), "public, max-age=60");
  const payload = await normal.json();
  assert.deepEqual(Object.keys(payload), ["checked_at", "checked_at_utc", "dashboards"]);
  assert.deepEqual(Object.keys(payload.dashboards), dashboards);
  assert.equal(payload.checked_at_utc, new Date(now).toISOString());
  now += 19999;
  for (const res of [...batch, await refresh(now)]) {
    checkBaseline(res);
    assert.equal(res.headers.get("Cache-Control"), "no-store");
    assert.equal(res.headers.get("Access-Control-Allow-Origin"), "*");
    assert.deepEqual(await res.json(), payload);
  }
  assert.equal(upstream.mock.callCount(), 10);
  now++;
  assert.equal((await (await refresh(now)).json()).checked_at_utc, new Date(now).toISOString());
  assert.equal(upstream.mock.callCount(), 15);
});
