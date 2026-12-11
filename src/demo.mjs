// Live demo: four real Pluck calls, printed as JSON.
// Usage:  node src/demo.mjs            (unkeyed preview)
//         PLUCK_KEY=plk1... node src/demo.mjs   (evaluation key)
import { callTool, x402Quote } from "./pluck.mjs";

const key = process.env.PLUCK_KEY || undefined;

const results = {};

results.score_tiktok_hook = await callTool(
  "score_tiktok_hook",
  { hook: "Stop scrolling: this tool scored my TikTok hook in 250ms" },
  key
);

results.audit_seo_geo_meta = await callTool("audit_seo_geo_meta", { url: "https://plucklive.com" }, key);

results.extract_url_markdown = await callTool("extract_url_markdown", { url: "https://example.com" }, key);

results.detect_store_tech_stack = await callTool("detect_store_tech_stack", { url: "https://allbirds.com" }, key);

// x402 quote: what would a paid call cost, without paying for it.
results.x402_quote_score_hook = await x402Quote("/api/x402/score-hook", "hook=" + encodeURIComponent("Stop scrolling"));

console.log(JSON.stringify(results, null, 2));
