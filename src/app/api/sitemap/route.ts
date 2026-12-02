import * as cheerio from 'cheerio'
import { AuditError, decodeHtml, normalizeInputUrl, safeFetch } from '@server/audit/http'
import { clientIp, takeRateLimit, withSlot } from '@server/limits'
import { jsonError } from '@server/stream'
import type { SitemapUrlEntry } from '@web/screens/sitemap-screen/sitemap-screen.types'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

function parseXmlSitemap(xml: string): { isIndex: boolean; entries: SitemapUrlEntry[] } {
	const $ = cheerio.load(xml, { xmlMode: true })
	const entries: SitemapUrlEntry[] = []

	const isIndex = $('sitemapindex > sitemap').length > 0
	if (isIndex) {
		$('sitemapindex > sitemap').each((_, el) => {
			if (entries.length >= 500) return
			const loc = $(el).find('loc').first().text().trim()
			if (!loc) return
			entries.push({
				loc,
				lastmod: $(el).find('lastmod').first().text().trim() || undefined,
				changefreq: 'index',
				priority: '—'
			})
		})

		return { isIndex: true, entries }
	}

	$('urlset > url').each((_, el) => {
		if (entries.length >= 500) return
		const loc = $(el).find('loc').first().text().trim()
		if (!loc) return
		entries.push({
			loc,
			lastmod: $(el).find('lastmod').first().text().trim() || undefined,
			changefreq: $(el).find('changefreq').first().text().trim() || undefined,
			priority: $(el).find('priority').first().text().trim() || undefined
		})
	})

	return { isIndex: false, entries }
}

/** POST /api/sitemap { url } — fetches and parses a live XML sitemap safely. */
export async function POST(request: Request): Promise<Response> {
	const body = (await request.json().catch(() => ({}))) as Record<string, unknown>
	const raw = typeof body.url === 'string' ? body.url.trim() : ''
	if (!raw) return jsonError('Enter a sitemap URL or domain.', 400)

	if (!takeRateLimit(`sitemap:${clientIp(request)}`)) {
		return jsonError("You've inspected a lot of sitemaps. Try again in an hour.", 429)
	}

	try {
		const normalized = normalizeInputUrl(raw)
		const target = /\.xml($|\?)/i.test(normalized)
			? normalized
			: `${new URL(normalized).origin}/sitemap.xml`

		const result = await withSlot(async () => {
			const res = await safeFetch(target, { timeoutMs: 15_000, maxBytes: 4 * 1024 * 1024 })
			if (!res.ok) {
				throw new AuditError(`Sitemap returned HTTP ${res.status}.`)
			}
			const xml = decodeHtml(res.body, res.contentType)
			const parsed = parseXmlSitemap(xml)

			return {
				sitemapUrl: res.url,
				isIndex: parsed.isIndex,
				urls: parsed.entries
			}
		})

		return Response.json(result)
	} catch (e) {
		const message = e instanceof AuditError ? e.message : "We couldn't load that sitemap."

		return jsonError(message, 422)
	}
}
