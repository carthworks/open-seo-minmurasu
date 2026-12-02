import type { Metadata } from 'next'
import Link from 'next/link'
import { buildLeadNewsletter } from '@server/notify/lead-newsletter'
import { getReport, getSettings } from '@server/store'
import { PageHeader } from '@web/components/page-header'
import type { AuditReport } from '@shared/types'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
	title: 'Newsletter Preview',
	robots: { index: false, follow: false }
}

const SAMPLE_REPORT: AuditReport = {
	id: 'sample-preview',
	version: 1,
	url: 'https://example-clinic.in',
	finalUrl: 'https://example-clinic.in/',
	domain: 'example-clinic.in',
	createdAt: new Date().toISOString(),
	durationMs: 1450,
	score: 68,
	grade: 'C+',
	categories: [],
	checks: [
		{
			id: 'missing-meta-desc',
			category: 'onpage',
			title: 'Missing meta description',
			status: 'fail',
			weight: 2,
			priority: 'high',
			summary: 'The homepage has no meta description tag for Google search snippets.'
		},
		{
			id: 'missing-llms-txt',
			category: 'ai',
			title: 'No /llms.txt file',
			status: 'warn',
			weight: 1,
			priority: 'medium',
			summary: 'AI models (ChatGPT, Gemini, Claude) lack a structured /llms.txt summary.'
		},
		{
			id: 'analytics-consent',
			category: 'analytics',
			title: 'Consent & privacy compliance signals',
			status: 'warn',
			weight: 1,
			priority: 'medium',
			summary: 'Google Analytics 4 is active without Google Consent Mode v2.'
		},
		{
			id: 'cro-social-proof',
			category: 'cro',
			title: 'Social proof (testimonials & reviews)',
			status: 'warn',
			weight: 1,
			priority: 'medium',
			summary: 'No Review or AggregateRating schema detected near primary CTAs.'
		}
	],
	overview: {
		title: 'Example Clinic',
		description: '',
		statusCode: 200,
		responseTimeMs: 140,
		loadTimeMs: 520,
		pageSizeBytes: 64000,
		htmlBytes: 14000,
		requests: 12,
		wordCount: 420,
		technologies: [],
		topKeywords: []
	},
	client: {
		fullName: 'Anand Murugesan',
		phone: '+91 98765 43210',
		email: 'anand@example-clinic.in',
		company: 'Murugesan Clinic',
		priority: 'Complete 360° Digital Presence',
		growthGoal: 'More qualified Google & AI search enquiries',
		deliveryChannel: 'whatsapp_call',
		consent: true
	},
	source: 'web'
}

const NewsletterPreviewPage = async (props: PageProps<'/newsletter-preview'>) => {
	const { id } = await props.searchParams
	const reportId = typeof id === 'string' ? id.trim() : ''
	const [settings, loadedReport] = await Promise.all([
		getSettings(),
		reportId ? getReport(reportId) : Promise.resolve(null)
	])
	const report = loadedReport ?? SAMPLE_REPORT
	const { subject, html } = buildLeadNewsletter(report, settings)

	return (
		<div className="screen">
			<PageHeader
				eyebrow="Sales & Marketing"
				title="Email Newsletter Visual Preview"
				description={`Subject: ${subject}`}
				actions={
					<Link className="button button--small" href="/leads">
						Back to Leads
					</Link>
				}
			/>
			<div className="report-card" style={{ padding: 0, overflow: 'hidden' }}>
				<iframe
					title="Sample Email Newsletter Preview"
					srcDoc={html}
					style={{
						width: '100%',
						minHeight: 820,
						border: 0,
						display: 'block',
						background: '#eef1f5'
					}}
				/>
			</div>
		</div>
	)
}

export default NewsletterPreviewPage
