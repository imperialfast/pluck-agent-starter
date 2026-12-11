// Minimal client for the Pluck MCP server (https://plucklive.com/api/mcp).
// Node >= 18 (uses global fetch). No dependencies.
//
// Free tier: mint a 30-day evaluation key (10 calls/day) at
//   curl -X POST https://plucklive.com/api/keys/free -H 'content-type: application/json' \
//        -d '{"email":"you@example.com"}'
// and send it as the x-pluck-key header. Without a key, a few unkeyed
// preview calls are allowed per day.
//
// x402 (no key at all): calls to /api/x402/* return HTTP 402 with the
// exact Base-USDC payment requirement in the WWW-Authenticate header.
// Paying it settles the call and returns the result in the 200 response.

const BASE = "https://plucklive.com";

async function mcp(request, key) {
  const headers = { "content-type": "application/json", "accept": "application/json, text/event-stream" };
  if (key) headers["x-pluck-key"] = key;
  const res = await fetch(BASE + "/api/mcp", { method: "POST", headers, body: JSON.stringify(request) });
  const text = await res.text();
  if (!res.ok) throw new Error("MCP HTTP " + res.status + ": " + text.slice(0, 300));
  const json = JSON.parse(text);
  if (json.error) throw new Error("MCP error: " + JSON.stringify(json.error));
  const content = json.result && json.result.content;
  const out = Array.isArray(content) ? content.map((c) => c.text || "").join("") : JSON.stringify(content);
  return { status: res.status, text: out, json: tryParse(out) };
}

function tryParse(s) { try { return JSON.parse(s); } catch { return null; } }

/** List the 23 tools exposed by the Pluck MCP server. */
export function listTools(key) {
  return mcp({ jsonrpc: "2.0", id: 1, method: "tools/list", params: {} }, key)
    .then((r) => r.json.tools);
}

/**
 * Call one Pluck tool by name, e.g.:
 *   callTool("score_tiktok_hook", { hook: "Stop scrolling..." }, key)
 *   callTool("audit_seo_geo_meta", { url: "https://example.com" }, key)
 *   callTool("extract_url_markdown", { url: "https://example.com" }, key)
 *   callTool("detect_store_tech_stack", { url: "https://shop.example.com" }, key)
 */
export function callTool(name, args, key) {
  return mcp({ jsonrpc: "2.0", id: 2, method: "tools/call", params: { name, arguments: args } }, key)
    .then((r) => ({ status: r.status, text: r.text, json: r.json }));
}

/**
 * Dry-run an x402 endpoint without paying: returns the 402 payment
 * requirement (Base USDC amount + payTo address) from WWW-Authenticate.
 * Real settlement needs a wallet that can sign an EIP-3009 transferWithAuthorization.
 */
export async function x402Quote(endpointPath, query) {
  const url = BASE + endpointPath + (query ? "?" + query : "");
  const res = await fetch(url);
  const body = await res.text();
  return {
    status: res.status,
    paymentRequired: res.status === 402 ? res.headers.get("www-authenticate") : null,
    body: body.slice(0, 500),
  };
}
