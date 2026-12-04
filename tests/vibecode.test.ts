import { describe, expect, it } from 'vitest'
import type { AuditReport } from '@shared/types'
import { buildVibecodePrompt, DEFAULT_VIBECODE_OPTIONS, fixableChecks } from '@shared/vibecode'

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

describe('fixableChecks', () => {
	it('puts failed checks before ones that need work', () => {
		const ids = fixableChecks(sampleReport).map((check) => check.id)

		expect(ids).toEqual(['missing-meta-desc', 'missing-llms-txt'])
	})
})

describe('buildVibecodePrompt', () => {
	it('lists only the checks it is given', () => {
		const [onlyFailure] = fixableChecks(sampleReport)
		const prompt = buildVibecodePrompt(sampleReport, [onlyFailure], DEFAULT_VIBECODE_OPTIONS)

		expect(prompt).toContain('Missing meta description')
		expect(prompt).not.toContain('No /llms.txt file')
		expect(prompt).toContain('fix 1 SEO & AI search issue on acme.example')
	})

	it('follows the chosen stack, format and options', () => {
		const prompt = buildVibecodePrompt(sampleReport, fixableChecks(sampleReport), {
			...DEFAULT_VIBECODE_OPTIONS,
			stack: 'wordpress',
			format: 'checklist',
			protectContent: false,
			stepByStep: true,
			notes: 'Keep the header as it is.'
		})

		expect(prompt).toContain('This is a WordPress site')
		expect(prompt).toContain('Do not write code yet')
		expect(prompt).not.toContain('Do not rewrite visible copy')
		expect(prompt).toContain('Fix one issue at a time')
		expect(prompt).toContain('Keep the header as it is.')
	})

	it('adds checklist rules only for the areas picked', () => {
		const aiOnly = fixableChecks(sampleReport).filter((check) => check.category === 'ai')
		const prompt = buildVibecodePrompt(sampleReport, aiOnly, DEFAULT_VIBECODE_OPTIONS)

		expect(prompt).toContain('AI search: allow GPTBot')
		expect(prompt).not.toContain('Metadata: <title>')
	})

	it('leaves out evidence, checklist and success criteria when switched off', () => {
		const prompt = buildVibecodePrompt(sampleReport, fixableChecks(sampleReport), {
			...DEFAULT_VIBECODE_OPTIONS,
			includeChecklist: false,
			includeVerification: false
		})

		expect(prompt).not.toContain('## Best-practice checklist')
		expect(prompt).not.toContain('## Done when')
	})
})
