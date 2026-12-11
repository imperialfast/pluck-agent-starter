# Pluck Agent Starter

A minimal, dependency-free Node.js starter for [Pluck](https://plucklive.com) -- the
TikTok Shop compliance and ecommerce API suite that autonomous AI agents can call
three ways: **MCP** (23 tools over Streamable HTTP), **x402** (pay per call in Base
USDC, no key), or a **free 30-day evaluation key** (10 calls/day).

Built as an open-source example for a Pluck Taskmarket bounty.
See [plucklive.com](https://plucklive.com) and
[plucklive.com/agents](https://plucklive.com/agents) for the full API surface and pricing.

## Install the MCP server (Claude Code / Cursor)

    claude mcp add --transport http pluck https://plucklive.com/api/mcp

The server exposes 23 read-only tools (SEO/GEO audits, TikTok hook scoring and
compliance screening, Shopify extraction, DNS/tech-stack detection, batch variants).
With no key, a few unkeyed preview calls work per day; for steady use, mint a free
evaluation key:

    curl -X POST https://plucklive.com/api/keys/free \
         -H 'content-type: application/json' \
         -d '{"email":"you@example.com"}'

and send it as the `x-pluck-key` header (the MCP server accepts it too).

## Run the live demo

Requires Node 18+ (global fetch). No packages to install.

    node src/demo.mjs

With an evaluation key:

    PLUCK_KEY=plk1... node src/demo.mjs

The demo makes four real MCP calls (hook scoring, SEO/GEO audit, URL-to-Markdown,
tech-stack detection) plus one x402 quote (the HTTP 402 payment requirement for a
paid call, without paying), and prints the raw JSON responses.
[samples/live-output-2026-12-11.json](samples/live-output-2026-12-11.json) holds the
unedited responses captured from this exact script on 2026-12-11.

## x402: pay per call, no key

Every `/api/x402/*` endpoint answers an unpaid call with HTTP 402 and a
`WWW-Authenticate` header carrying the exact Base-USDC amount, payTo address and
EIP-3009 scheme. An agent with a Base wallet signs the `transferWithAuthorization`
and retries; the facilitator settles the transfer and the 200 response contains the
result. `src/pluck.mjs` exports `x402Quote()` to inspect the requirement without paying.

## Layout

    src/pluck.mjs     client: mcp(), listTools(), callTool(), x402Quote()
    src/demo.mjs      four live MCP calls + one x402 quote
    samples/          real captured responses (date-stamped)

MIT licensed.
