Implementation Plan
MIN MURASU Open SEO – Public REST API (/api/v1) Implementation Plan
1. Repository & Architecture Inventory (Verified)
Framework & Runtime: Next.js 16.4.5 (App Router, Turbopack), React 19.3.0, TypeScript 6.0.3, Node.js 22.x, pnpm@12.10.1, deployed on Vercel (vercel.json, next.config.ts).
Storage & Caching (src/server/store.ts): Dual adapter — Upstash Redis REST (src/server/redis.ts, openseo:* keys + withRedisLock) when UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN are set, falling back to JSON files in OPENSEO_DATA_DIR (or tmpdir()/openseo-data on Vercel).
Reusable SEO & Audit Engines:
src/server/audit/index.ts (runAudit) — 12-area, 90-check engine (onpage, performance, usability, security, links, social, ai, local, accessibility, trust, analytics, cro).
src/server/audit/crawl.ts — multi-page site crawler.
src/server/audit/analytics.ts (runAnalyticsScan) — standalone Analytics & Tracking scanner.
src/server/audit/cro.ts (runCroScan) — standalone CRO & Lead Capture scanner.
src/server/llm-visibility.ts (runLlmVisibilityScan) — ChatGPT, Gemini, and Claude visibility scanner.
src/server/link-intelligence/ — link inventory, broken/redirect/anchor analysis, and CSV export.
src/server/monitors/ — recurring monitor storage & runner.
src/server/audit/http.ts — SSRF-hardened safeFetch with PRIVATE_V4 / IPv6 private range blocking (isPrivateIp) and DNS resolution checks.
Existing Internal API Routes (src/app/api/*):
/api/audit, /api/crawl, /api/crawls, /api/compare, /api/preview, /api/reports, /api/reports/[id]/links/*, /api/monitors/*, /api/keyword-audit/*, /api/llm-visibility, /api/ai/*, /api/settings, /api/whois, /api/auth/*, /api/mcp (src/server/mcp/).
Auth & Security (src/proxy.ts):
Nonce-based CSP, ADMIN_PASSWORD Basic Auth + signed HttpOnly cookie (src/shared/auth.ts) for admin UI/APIs.
Key Gaps Identified
Single-Tenant Storage: store.ts and link-intelligence/store.ts store global openseo:* keys with no tenantId namespace or ownership check.
In-Memory Rate Limiting: src/server/limits.ts uses processWide('rate-limits', ...) in-memory maps, which reset across Vercel serverless instances. Needs Redis-backed sliding-window rate limiting and monthly quota metering.
No API Key Auth / Scopes: No murasu_live_ / murasu_test_ key issuance, SHA-256 hashing, expiry, rotation, or tenant resolution.
Synchronous Long Requests: /api/audit and /api/crawl run inline (maxDuration = 300). Public API needs 202 Accepted async jobs (job_id) + background worker (e.g., Upstash QStash) so clients don't hit serverless timeouts.
Server-Side PDF Download: Currently PDF export uses browser window.print() + src/web/styles/print.css. GET /api/v1/reports/:id/download requires either a server-side PDF renderer (e.g., @react-pdf/renderer or headless Chromium / external PDF service) or a signed time-limited print-render endpoint.
No Standardized Envelope / OpenAPI: Current routes return mixed shapes; /api/v1 needs { success, data, meta: { request_id, api_version } }, OpenAPI 3.1 JSON, and /api-docs.
2. Target Architecture (Transport-Independent)

Separate concerns so both REST /api/v1 and future OAuth 2.1 MCP share the exact same core:

src/server/platform/tenants.ts — Tenant accounts, subscription plans (free, starter, professional, business), quota definitions.
src/server/platform/api-keys.ts — Generate murasu_live_ / murasu_test_ keys, store only SHA-256(key) in Redis, validate expiry/revocation/scopes, support rotation.
src/server/platform/metering.ts — Atomic Redis counters for requests:daily, audits:monthly, crawl_pages:monthly, reports:monthly; pre-flight quota check; rollback/no-charge on non-billable validation failures.
src/server/platform/rate-limit.ts — Redis-backed per-key & per-tenant rate limiter (429 with Retry-After).
src/server/platform/audit-log.ts — Append-only request/security/billing audit log per tenant.
src/server/platform/jobs.ts — Async job queue (queued → running → completed | failed) stored in Redis and dispatched via Upstash QStash (with inline fallback for local dev).
src/server/platform/envelope.ts — ok(data, status, requestId), fail(code, message, status, requestId), request_id (req_<uuid>), Zod request validation, safe error mapping (never leaks stack traces).
src/server/platform/tenant-store.ts — Tenant-scoped wrapper (openseo:t:<tenantId>:...) around audit, crawl, reports, links, and monitors so cross-tenant access is impossible.
3. /api/v1 Endpoint Mapping
Endpoint	Method	Underlying Reusable Engine	Sync / Async
/api/v1/audit	POST	runAudit (src/server/audit/index.ts)	202 Async Job (job_id)
/api/v1/audit/:id	GET	tenant-store.getReport	200 (status + scores)
/api/v1/audit/:id/issues	GET	report.checks + severity filter & pagination	200
/api/v1/crawl	POST	runCrawl (src/server/audit/crawl.ts)	202 Async Job (job_id)
/api/v1/crawl/:id	GET	tenant-store.getCrawl	200
/api/v1/score/:domain	GET	Latest tenant report for :domain	200
/api/v1/compare	POST	compareReports (src/shared/compare.ts)	200
/api/v1/ai-visibility	POST	aiChecks + runLlmVisibilityScan	200
/api/v1/analytics	POST	runAnalyticsScan (src/server/audit/analytics.ts)	200
/api/v1/cro	POST	runCroScan (src/server/audit/cro.ts)	200
/api/v1/links	POST	buildLinkInventoryFromAudit / link-intelligence	200
/api/v1/reports/:id	GET	tenant-store.getReport	200
/api/v1/reports/:id/download	GET	Signed time-limited PDF generator	200 (application/pdf)
/api/v1/monitor	POST	monitors store + runMonitor	201
/api/v1/monitor/:id	GET / DELETE	monitors store (tenant-scoped)	200
4. Phased Implementation Roadmap
Phase 1: Platform Core (Tenants, API Keys, Metering, Envelope)
Implement tenants.ts, api-keys.ts (murasu_live_ / murasu_test_, SHA-256 hashing, scopes, expiry, rotation), rate-limit.ts, metering.ts, audit-log.ts, and envelope.ts.
Create withApiV1Auth({ scope, billableUnit }) middleware wrapper for /api/v1/* routes and update src/proxy.ts to allow Bearer murasu_* on /api/v1/* without ADMIN_PASSWORD Basic/Cookie redirect.
Build tenant-store.ts enforcing strict tenantId isolation on all reads/writes.
Phase 2: Async Job Queue & Worker
Implement jobs.ts + internal signed worker route POST /api/internal/worker (verified by QStash signature or INTERNAL_WORKER_SECRET) so POST /api/v1/audit and POST /api/v1/crawl return 202 immediately and execute reliably without Vercel 300s timeouts.
Phase 3: /api/v1 Endpoints & Server-Side PDF Download
Implement all 10 endpoint groups (A–J) reusing existing audit/crawl/analytics/cro/links/monitor/llm-visibility engines.
Implement signed time-limited download tokens (?token=...&exp=...) + server-side PDF generation for GET /api/v1/reports/:id/download.
Verify SSRF protection (safeFetch / isPrivateIp) on every URL-accepting /api/v1 route.
Phase 4: OpenAPI 3.1, Swagger UI & Developer Portal
Generate OpenAPI 3.1 JSON at GET /api/v1/openapi.json.
Publish interactive Swagger UI at /api-docs with cURL, JavaScript, and Python examples.
Build /developer Developer Portal (MIN MURASU styled, protected by admin/tenant session) for key generation, revocation, rotation, test key creation, usage/quota charts, request logs, and plan info.
Phase 5: MCP OAuth 2.1 Readiness & Transport Decoupling
Refactor src/server/mcp/tools.ts to call the same tenant-scoped services and metering.ts as /api/v1, and document the OAuth 2.1 authorization server integration path (/.well-known/oauth-protected-resource, Bearer token validation).
Phase 6: QA, Postman Collection & Production Verification
Write Vitest integration tests covering every /api/v1 endpoint, valid/invalid/expired/revoked keys, cross-tenant isolation (403/404), rate limits (429), quota exhaustion, failed-request non-billing, pagination, async jobs, PDF download, and SSRF blocking.
Export postman/min-murasu-open-seo-v1.postman_collection.json, update .env.example, and verify cleaner.mjs, tsc --noEmit, vitest run, next build, and live Vercel smoke tests.
5. Decisions Needed Before Phase 1 Execution
Background Worker Transport: Confirm Upstash QStash (recommended for Vercel Hobby/Pro) vs. inline execution (limited to 300s).
Server-Side PDF Engine: Confirm lightweight structured PDF generation (e.g. pdf-lib / @react-pdf/renderer, zero headless browser needed on Vercel) vs. external Chromium service.
Developer Portal Access: Confirm whether /developer is admin-managed (for you to issue keys to customers) or self-serve customer signup.