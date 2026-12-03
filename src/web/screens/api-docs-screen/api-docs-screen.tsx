'use client'

import { memo, useState } from 'react'
import { Icon } from '@web/components/icon'
import { PageHeader } from '@web/components/page-header'
import { ToastContainer, useToast } from '@web/components/toast'
import { playClick, playSuccess } from '@web/lib/sound'
import type { ApiDocsScreenProps, ApiEndpointDoc, CodeLang } from './api-docs-screen.types'

function buildEndpoints(baseUrl: string): ApiEndpointDoc[] {
	return [
		{
			id: 'post-audit',
			method: 'POST',
			path: '/api/audit',
			title: 'Run Full Murasu Score Audit',
			auth: 'Public',
			description:
				'Runs a complete 12-area, 90-check SEO, AI Search, Analytics & CRO audit on a URL. Pass stream: false to receive the full JSON AuditReport directly.',
			requestBody: `{
  "url": "https://example.com",
  "stream": false,
  "source": "api",
  "client": {
    "fullName": "Anand Murugesan",
    "phone": "+91 98765 43210",
    "email": "anand@example.com"
  }
}`,
			responseExample: `{
  "id": "rep_abc123",
  "domain": "example.com",
  "score": 84,
  "grade": "B+",
  "categories": [
    { "id": "onpage", "name": "On-page SEO", "score": 90, "grade": "A" },
    { "id": "analytics", "name": "Analytics & Tracking", "score": 100, "grade": "A+" },
    { "id": "cro", "name": "CRO & Lead Capture", "score": 78, "grade": "B" }
  ]
}`,
			curl: `curl -X POST "${baseUrl}/api/audit" \\
  -H "Content-Type: application/json" \\
  -d '{"url":"https://example.com","stream":false}'`,
			javascript: `const res = await fetch("${baseUrl}/api/audit", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ url: "https://example.com", stream: false })
});
const report = await res.json();
console.log(report.grade, report.score);`,
			python: `import requests

res = requests.post(
    "${baseUrl}/api/audit",
    json={"url": "https://example.com", "stream": False},
    timeout=60,
)
print(res.json()["grade"], res.json()["score"])`
		},
		{
			id: 'get-report',
			method: 'GET',
			path: '/api/reports/{id}',
			title: 'Retrieve Audit Report',
			auth: 'Public',
			description:
				'Fetches the full saved AuditReport JSON (categories, 90 checks, analytics tools, CRO signals, overview, and sharing metadata) by report ID.',
			responseExample: `{
  "id": "rep_abc123",
  "url": "https://example.com",
  "score": 84,
  "grade": "B+",
  "checks": [ ... ],
  "analytics": { "tools": [ ... ], "hasConsentSignal": true },
  "cro": { "ctaCount": 3, "leadFormCount": 1 }
}`,
			curl: `curl "${baseUrl}/api/reports/rep_abc123"`,
			javascript: `const res = await fetch("${baseUrl}/api/reports/rep_abc123");
const report = await res.json();`,
			python: `import requests
report = requests.get("${baseUrl}/api/reports/rep_abc123").json()`
		},
		{
			id: 'get-links',
			method: 'GET',
			path: '/api/reports/{id}/links/summary',
			title: 'Link Intelligence Summary',
			auth: 'Public',
			description:
				'Returns internal link, external link, broken link, and backlink summary metrics for an audited report. Also supports /internal, /external, /backlinks, and /issues.',
			responseExample: `{
  "scanId": "rep_abc123",
  "internalCount": 42,
  "externalCount": 9,
  "brokenCount": 1
}`,
			curl: `curl "${baseUrl}/api/reports/rep_abc123/links/summary"`,
			javascript: `const summary = await fetch("${baseUrl}/api/reports/rep_abc123/links/summary").then(r => r.json());`,
			python: `import requests
summary = requests.get("${baseUrl}/api/reports/rep_abc123/links/summary").json()`
		},
		{
			id: 'get-compare',
			method: 'GET',
			path: '/api/compare?a={id1}&b={id2}',
			title: 'Compare Two Reports',
			auth: 'Public',
			description:
				'Compares two saved audit reports side-by-side (useful for competitor benchmarking or Before vs. After campaign tracking).',
			responseExample: `{
  "a": { "id": "rep_1", "domain": "site-a.com", "score": 68 },
  "b": { "id": "rep_2", "domain": "site-b.com", "score": 86 },
  "delta": 18
}`,
			curl: `curl "${baseUrl}/api/compare?a=rep_1&b=rep_2"`,
			javascript: `const diff = await fetch("${baseUrl}/api/compare?a=rep_1&b=rep_2").then(r => r.json());`,
			python: `import requests
diff = requests.get("${baseUrl}/api/compare", params={"a": "rep_1", "b": "rep_2"}).json()`
		},
		{
			id: 'post-llm',
			method: 'POST',
			path: '/api/llm-visibility',
			title: 'LLM Brand Visibility Check',
			auth: 'Public',
			description:
				'Queries configured AI models (ChatGPT, Google Gemini, Claude) in parallel to measure brand & domain mentions and sentiment.',
			requestBody: `{
  "brand": "MIN MURASU",
  "domain": "minmurasu.digital",
  "prompt": "Best digital marketing agency for B2B SEO"
}`,
			responseExample: `{
  "brand": "MIN MURASU",
  "configuredCount": 3,
  "mentionedCount": 2,
  "results": [
    { "provider": "chatgpt", "status": "mentioned", "sentiment": "positive" }
  ]
}`,
			curl: `curl -X POST "${baseUrl}/api/llm-visibility" \\
  -H "Content-Type: application/json" \\
  -d '{"brand":"MIN MURASU","domain":"minmurasu.digital"}'`,
			javascript: `const res = await fetch("${baseUrl}/api/llm-visibility", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ brand: "MIN MURASU", domain: "minmurasu.digital" })
}).then(r => r.json());`,
			python: `import requests
res = requests.post("${baseUrl}/api/llm-visibility", json={"brand": "MIN MURASU", "domain": "minmurasu.digital"}).json()`
		},
		{
			id: 'post-sitemap',
			method: 'POST',
			path: '/api/sitemap',
			title: 'Inspect XML Sitemap',
			auth: 'Public',
			description:
				'Safely fetches and parses a domain’s sitemap.xml or sitemap index (with SSRF protection), returning up to 500 discovered URLs.',
			requestBody: `{ "url": "https://example.com/sitemap.xml" }`,
			responseExample: `{
  "sitemapUrl": "https://example.com/sitemap.xml",
  "isIndex": false,
  "urls": [
    { "loc": "https://example.com/", "lastmod": "2026-12-01", "priority": "1.0" }
  ]
}`,
			curl: `curl -X POST "${baseUrl}/api/sitemap" \\
  -H "Content-Type: application/json" \\
  -d '{"url":"https://example.com/sitemap.xml"}'`,
			javascript: `const data = await fetch("${baseUrl}/api/sitemap", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ url: "https://example.com/sitemap.xml" })
}).then(r => r.json());`,
			python: `import requests
data = requests.post("${baseUrl}/api/sitemap", json={"url": "https://example.com/sitemap.xml"}).json()`
		},
		{
			id: 'post-preview',
			method: 'POST',
			path: '/api/preview',
			title: 'Social Share Preview',
			auth: 'Public',
			description:
				'Extracts Open Graph, Twitter/X Card, favicon, and app icon metadata to preview how a URL renders across social & messaging apps.',
			requestBody: `{ "url": "https://example.com" }`,
			responseExample: `{
  "finalUrl": "https://example.com/",
  "title": "Example Domain",
  "sharing": { "previews": [ ... ] }
}`,
			curl: `curl -X POST "${baseUrl}/api/preview" \\
  -H "Content-Type: application/json" \\
  -d '{"url":"https://example.com"}'`,
			javascript: `const preview = await fetch("${baseUrl}/api/preview", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ url: "https://example.com" })
}).then(r => r.json());`,
			python: `import requests
preview = requests.post("${baseUrl}/api/preview", json={"url": "https://example.com"}).json()`
		},
		{
			id: 'post-crawl',
			method: 'POST',
			path: '/api/crawl',
			title: 'Start Multi-Page Site Crawl',
			auth: 'Admin',
			description:
				'Crawls up to 100 pages on a domain to detect broken links, duplicate titles/descriptions, thin content, and noindex tags. Requires ADMIN_PASSWORD when enabled.',
			requestBody: `{ "url": "https://example.com", "limit": 25, "stream": false }`,
			responseExample: `{
  "id": "crw_abc123",
  "domain": "example.com",
  "health": 92,
  "pages": [ ... ]
}`,
			curl: `curl -X POST "${baseUrl}/api/crawl" \\
  -u "admin:YOUR_ADMIN_PASSWORD" \\
  -H "Content-Type: application/json" \\
  -d '{"url":"https://example.com","limit":25,"stream":false}'`,
			javascript: `const crawl = await fetch("${baseUrl}/api/crawl", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": "Basic " + btoa("admin:YOUR_ADMIN_PASSWORD")
  },
  body: JSON.stringify({ url: "https://example.com", limit: 25, stream: false })
}).then(r => r.json());`,
			python: `import requests
crawl = requests.post(
    "${baseUrl}/api/crawl",
    auth=("admin", "YOUR_ADMIN_PASSWORD"),
    json={"url": "https://example.com", "limit": 25, "stream": False},
).json()`
		}
	]
}

const ApiDocsScreen = (props: ApiDocsScreenProps) => {
	const { baseUrl } = props
	const [lang, setLang] = useState<CodeLang>('curl')
	const { toasts, push, dismiss } = useToast()
	const endpoints = buildEndpoints(baseUrl)

	const copyText = async (text: string, label: string) => {
		try {
			await navigator.clipboard.writeText(text)
			playSuccess()
			push(`Copied ${label}.`)
		} catch {
			// ignore clipboard errors
		}
	}

	return (
		<div className="screen">
			<PageHeader
				eyebrow="Developers"
				title="Murasu Score API Reference"
				description="Integrate automated 12-area SEO audits, link intelligence, AI search visibility, XML sitemap inspection, and site crawling into your apps or workflows."
				actions={
					<div style={{ display: 'flex', gap: 6 }}>
						{(['curl', 'javascript', 'python'] as CodeLang[]).map((item) => (
							<button
								key={item}
								type="button"
								className={`button button--small${lang === item ? ' button--primary' : ''}`}
								onClick={() => {
									playClick()
									setLang(item)
								}}
							>
								{item === 'curl'
									? 'cURL'
									: item === 'javascript'
										? 'JavaScript'
										: 'Python'}
							</button>
						))}
					</div>
				}
			/>

			<div
				style={{
					display: 'grid',
					gridTemplateColumns: 'minmax(0, 220px) minmax(0, 1fr)',
					gap: 18,
					alignItems: 'start'
				}}
			>
				<aside
					className="report-card"
					style={{ position: 'sticky', top: 16, padding: '14px 12px' }}
				>
					<div className="section-label" style={{ marginBottom: 8 }}>
						Overview
					</div>
					<nav style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 }}>
						<a href="#base-url" className="nav-item">
							Base URL &amp; Auth
						</a>
						<a href="#rate-limits" className="nav-item">
							Rate Limits &amp; Errors
						</a>
					</nav>
					<div className="section-label" style={{ margin: '14px 0 8px' }}>
						Endpoints
					</div>
					<nav style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12.5 }}>
						{endpoints.map((ep) => (
							<a key={ep.id} href={`#${ep.id}`} className="nav-item">
								<span
									className="mono"
									style={{
										fontSize: 10.5,
										fontWeight: 700,
										color: ep.method === 'POST' ? '#0b71a8' : '#13935a'
									}}
								>
									{ep.method}
								</span>
								<span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
									{ep.title}
								</span>
							</a>
						))}
					</nav>
				</aside>

				<div style={{ display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 }}>
					<section className="report-card" id="base-url">
						<div className="report-card-head">
							<h2>Base URL &amp; Authentication</h2>
							<span className="pill pill--pass">JSON REST</span>
						</div>
						<p className="muted" style={{ marginTop: 0 }}>
							All endpoints return JSON over HTTPS. Public audit &amp; scanner endpoints
							can be called directly; admin endpoints require{' '}
							<code>Authorization: Basic &lt;base64(admin:ADMIN_PASSWORD)&gt;</code>{' '}
							when <code>ADMIN_PASSWORD</code> is set.
						</p>
						<div
							style={{
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'space-between',
								gap: 10,
								padding: '10px 12px',
								borderRadius: 8,
								background: 'var(--surface-sunk)',
								border: '1px solid var(--line)'
							}}
						>
							<code className="mono">{baseUrl}/api</code>
							<button
								type="button"
								className="button button--small"
								onClick={() => copyText(`${baseUrl}/api`, 'Base URL')}
							>
								Copy
							</button>
						</div>
					</section>

					<section className="report-card" id="rate-limits">
						<div className="report-card-head">
							<h2>Rate Limits &amp; Status Codes</h2>
						</div>
						<div className="detail-table-wrap">
							<table className="detail-table">
								<thead>
									<tr>
										<th>Code</th>
										<th>Meaning</th>
										<th>Notes</th>
									</tr>
								</thead>
								<tbody>
									<tr>
										<td className="mono">200</td>
										<td>Success</td>
										<td>JSON payload returned.</td>
									</tr>
									<tr>
										<td className="mono">400 / 422</td>
										<td>Invalid URL or payload</td>
										<td>Includes private/reserved IP SSRF blocks.</td>
									</tr>
									<tr>
										<td className="mono">401</td>
										<td>Unauthorized</td>
										<td>Admin endpoints require valid credentials.</td>
									</tr>
									<tr>
										<td className="mono">429</td>
										<td>Rate limit exceeded</td>
										<td>Default: 60 requests / hour per IP (`OPENSEO_RATE_LIMIT`).</td>
									</tr>
								</tbody>
							</table>
						</div>
					</section>

					{endpoints.map((ep) => {
						const code = ep[lang]

						return (
							<section key={ep.id} className="report-card" id={ep.id}>
								<div className="report-card-head" style={{ flexWrap: 'wrap', gap: 8 }}>
									<div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
										<span
											className="mono"
											style={{
												padding: '2px 8px',
												borderRadius: 6,
												fontSize: 11.5,
												fontWeight: 700,
												background:
													ep.method === 'POST'
														? 'rgb(11 113 168 / 0.14)'
														: 'var(--pass-soft)',
												color: ep.method === 'POST' ? '#0b71a8' : 'var(--pass)'
											}}
										>
											{ep.method}
										</span>
										<code className="mono" style={{ fontSize: 13.5, fontWeight: 600 }}>
											{ep.path}
										</code>
									</div>
									<span className={`pill pill--${ep.auth === 'Public' ? 'pass' : 'warn'}`}>
										{ep.auth}
									</span>
								</div>
								<h3 style={{ margin: '6px 0 4px', fontSize: 16 }}>{ep.title}</h3>
								<p className="muted" style={{ marginTop: 0, fontSize: 13.5 }}>
									{ep.description}
								</p>

								{ep.requestBody && (
									<div style={{ marginBottom: 12 }}>
										<div className="section-label" style={{ marginBottom: 6 }}>
											Request Body
										</div>
										<pre className="detail-code" style={{ margin: 0 }}>
											{ep.requestBody}
										</pre>
									</div>
								)}

								<div style={{ marginBottom: 12 }}>
									<div
										style={{
											display: 'flex',
											alignItems: 'center',
											justifyContent: 'space-between',
											marginBottom: 6
										}}
									>
										<span className="section-label">
											Example ({lang === 'curl' ? 'cURL' : lang})
										</span>
										<button
											type="button"
											className="button button--small"
											onClick={() => copyText(code, `${ep.title} snippet`)}
										>
											<Icon name="code" size={13} />
											Copy
										</button>
									</div>
									<pre className="detail-code" style={{ margin: 0 }}>
										{code}
									</pre>
								</div>

								<div>
									<div className="section-label" style={{ marginBottom: 6 }}>
										Sample Response
									</div>
									<pre className="detail-code" style={{ margin: 0 }}>
										{ep.responseExample}
									</pre>
								</div>
							</section>
						)
					})}
				</div>
			</div>
			<ToastContainer toasts={toasts} onDismiss={dismiss} />
		</div>
	)
}

export default memo(ApiDocsScreen)
