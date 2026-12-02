import { describe, expect, it } from 'vitest'
import { buildLeadNewsletter } from '@server/notify/lead-newsletter'
import { DEFAULT_SETTINGS } from '@shared/settings'
import type { AuditReport } from '@shared/types'

const sampleReport: AuditReport = {
	id: 'rep_123456',
	version: 1,
	url: 'https://acme.example',
	finalUrl: 'https://acme.example/',
	domain: 'acme.example',
	createdAt: '2026-12-02T08:00:00.000Z',
	durationMs: 1200,
	score: 68,
	grade: 'C+',
	categories: [],
	checks: [
		{
			id: 'missing-llms-txt',
			category: 'ai',
			title: 'No /llms.txt file',
			status: 'warn',
			weight: 1,
			priority: 'medium',
			summary: 'AI assistants do not have an /llms.txt guide for this domain.'
		},
		{
			id: 'missing-meta-desc',
			category: 'onpage',
			title: 'Missing meta description',
			status: 'fail',
			weight: 2,
			priority: 'high',
			summary: 'The page has no meta description tag.'
		}
	],
	overview: {
		title: 'Acme Corp',
		description: '',
		statusCode: 200,
		responseTimeMs: 120,
		loadTimeMs: 450,
		pageSizeBytes: 50000,
		htmlBytes: 12000,
		requests: 8,
		wordCount: 350,
		technologies: [],
		topKeywords: []
	},
	client: {
		fullName: 'Anand <script>',
		phone: '+91 98765 43210',
		email: 'anand@acme.example',
		company: 'Acme Industrial',
		priority: 'SEO & Organic Traffic',
		growthGoal: 'Get more B2B leads',
		deliveryChannel: 'whatsapp_call',
		consent: true
	},
	source: 'web'
}

describe('buildLeadNewsletter', () => {
	it('builds escaped HTML and text newsletter with score, findings, and Google + AI visibility pitch', () => {
		const settings = { ...DEFAULT_SETTINGS, appUrl: 'https://open-seo-minmurasu.vercel.app' }
		const { subject, text, html } = buildLeadNewsletter(sampleReport, settings)

		expect(subject).toContain('acme.example')
		expect(subject).toContain('C+')
		expect(subject).toContain('68/100')
		expect(text).toContain('ChatGPT, Gemini & Claude')
		expect(text).toContain('https://open-seo-minmurasu.vercel.app/report/rep_123456')
		expect(html).not.toContain('<script>')
		expect(html).toContain('Anand &lt;script&gt;')
		expect(html).toContain('Missing meta description')
		expect(html).toContain('AI Search Visibility')
	})
})
