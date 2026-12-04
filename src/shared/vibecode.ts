/**
 * Builds the VibeCode prompt: a ready-to-paste brief that tells an AI coding tool how to fix the
 * findings someone picked from an audit. The report's quick modal and the prompt builder page
 * both use it, so they never drift apart.
 */
import { CATEGORIES, PRIORITY_RANK } from './grades'
import type { VibecodeTargetStack } from './settings'
import type { AuditReport, CategoryId, CheckResult, Detail } from './types'

export type VibecodeTool = 'generic' | 'cursor' | 'claude-code' | 'v0' | 'lovable' | 'antigravity'

export type VibecodeFormat = 'diffs' | 'guide' | 'checklist'

export interface VibecodeOptions {
	tool: VibecodeTool
	stack: VibecodeTargetStack
	format: VibecodeFormat
	/** Add the evidence each check found: code, lists and values. */
	includeDetails: boolean
	/** Add the general checklist for the categories picked. */
	includeChecklist: boolean
	/** End with what must pass when the page is audited again. */
	includeVerification: boolean
	/** Tell the tool not to rewrite visible copy or change the design. */
	protectContent: boolean
	/** Ask for one fix at a time, waiting for a go-ahead in between. */
	stepByStep: boolean
	/** Free-text instructions added to the end. */
	notes: string
}

export type VibecodeToggle =
	'includeDetails' | 'includeChecklist' | 'includeVerification' | 'protectContent' | 'stepByStep'

export interface VibecodeChoice<T extends string> {
	value: T
	label: string
	hint: string
}

export const DEFAULT_VIBECODE_OPTIONS: VibecodeOptions = {
	tool: 'generic',
	stack: 'generic',
	format: 'diffs',
	includeDetails: true,
	includeChecklist: true,
	includeVerification: true,
	protectContent: true,
	stepByStep: false,
	notes: ''
}

export const VIBECODE_TOOL_CHOICES: VibecodeChoice<VibecodeTool>[] = [
	{ value: 'generic', label: 'Any AI tool', hint: 'ChatGPT, Gemini or any assistant' },
	{ value: 'cursor', label: 'Cursor', hint: 'Agent mode in your project' },
	{ value: 'claude-code', label: 'Claude Code', hint: 'Plans, edits and runs the build' },
	{ value: 'v0', label: 'v0', hint: 'Regenerates components and pages' },
	{ value: 'lovable', label: 'Lovable', hint: 'Edits a Lovable project' },
	{ value: 'antigravity', label: 'Antigravity', hint: 'Plans as a task, then verifies' }
]

export const VIBECODE_STACK_CHOICES: VibecodeChoice<VibecodeTargetStack>[] = [
	{ value: 'generic', label: 'Not sure', hint: 'The tool detects the framework' },
	{ value: 'nextjs', label: 'Next.js', hint: 'App Router' },
	{ value: 'wordpress', label: 'WordPress', hint: 'Theme, plugins, wp-admin' },
	{ value: 'shopify', label: 'Shopify', hint: 'Liquid theme' },
	{ value: 'html', label: 'Static HTML', hint: 'HTML, CSS and JS files' }
]

export const VIBECODE_FORMAT_CHOICES: VibecodeChoice<VibecodeFormat>[] = [
	{ value: 'diffs', label: 'Code changes', hint: 'Drop-in diffs for every file' },
	{ value: 'guide', label: 'Step-by-step guide', hint: 'Plain language, for non-developers' },
	{ value: 'checklist', label: 'Task plan only', hint: 'Prioritised tasks, no code yet' }
]

export const VIBECODE_TOGGLES: { key: VibecodeToggle; label: string; hint: string }[] = [
	{
		key: 'includeDetails',
		label: 'Include evidence',
		hint: 'The code and values each check found'
	},
	{
		key: 'includeChecklist',
		label: 'Include best-practice checklist',
		hint: 'General rules for the areas you picked'
	},
	{
		key: 'includeVerification',
		label: 'Include success criteria',
		hint: 'What must pass when you re-audit'
	},
	{
		key: 'protectContent',
		label: "Don't change copy or design",
		hint: 'Keeps visible text and layout as they are'
	},
	{ key: 'stepByStep', label: 'One fix at a time', hint: 'The tool waits for your go-ahead' }
]

const TOOL_INSTRUCTIONS: Record<VibecodeTool, string> = {
	generic:
		'Work through the issues in the order given. For each one, say which file(s) to change and show the change.',
	cursor: 'Use Agent mode with this repository open. Search the codebase for where each issue lives before editing, and work through the issues in the order given.',
	'claude-code':
		"First explore the repository and write a short plan listing the files you will touch. Then make the edits, and run the project's build and lint commands afterwards to confirm nothing broke.",
	v0: 'Update the existing components and pages rather than generating new ones from scratch, and keep the current design system.',
	lovable:
		'Edit the existing project files in place, keep the current design and components, and avoid adding new dependencies unless an issue needs one.',
	antigravity:
		'Create a task plan first, then implement each fix and verify it in the browser preview before moving on.'
}

const STACK_INSTRUCTIONS: Record<VibecodeTargetStack, string> = {
	generic:
		'Detect the framework and hosting from the project files first, and apply each fix in the idiomatic way for that stack.',
	nextjs: 'This is a Next.js App Router project. Use the Metadata API (metadata / generateMetadata) for titles, descriptions, canonicals and Open Graph; next/image for images; app/robots.ts and app/sitemap.ts for crawl files; security headers in next.config; and JSON-LD in a <script type="application/ld+json"> in the relevant layout or page.',
	wordpress:
		'This is a WordPress site. Never edit WordPress core. Prefer settings in the SEO plugin (Yoast or Rank Math) and wp-admin; for code, use a child theme or a small custom plugin (functions.php hooks). Give wp-admin click paths where no code is needed.',
	shopify:
		'This is a Shopify store. Work in the theme (Online Store → Themes → Edit code): theme.liquid, sections and snippets, plus Shopify admin settings (Preferences, SEO fields, apps). Server headers and robots rules are limited on Shopify, so say when a fix is not possible and suggest the closest alternative.',
	html: "This is a static HTML/CSS/JS site. Edit the HTML files directly, and use .htaccess, nginx config or the host's headers file (e.g. Netlify _headers, vercel.json) for redirects and security headers."
}

const FORMAT_INSTRUCTIONS: Record<VibecodeFormat, string> = {
	diffs: 'Reply with concise, drop-in code diffs for every file you change, grouped by issue.',
	guide: 'Explain each fix in plain language with numbered steps someone without coding experience can follow. Include the exact code or settings to paste, and say where it goes.',
	checklist:
		'Do not write code yet. Reply with a prioritised task plan: one task per issue with the file(s) or settings involved, an effort estimate (S / M / L), and the order to do them in.'
}

/** General rules per area, added when the checklist is on and an issue from that area is picked. */
const CATEGORY_CHECKLIST: Partial<Record<CategoryId, string>> = {
	onpage: 'Metadata: <title> 50–60 characters, meta description 120–160 characters, a self-referencing canonical, exactly one <h1> and no skipped heading levels.',
	performance:
		'Performance: defer non-critical scripts, remove render-blocking CSS, lazy-load below-the-fold images, serve WebP/AVIF with explicit width and height.',
	usability:
		'Usability: mobile viewport set, tap targets large enough, readable font sizes, no inline styles where a stylesheet will do.',
	security:
		'Security: HTTPS everywhere with HSTS, a strict Content-Security-Policy (no unsafe-inline scripts), X-Content-Type-Options, Referrer-Policy and Permissions-Policy.',
	links: 'Links: no broken links, descriptive link text, no nofollow on internal links.',
	social: 'Social: complete Open Graph and Twitter card tags with a 1200×630 share image under 300 KB.',
	ai: 'AI search: allow GPTBot, ClaudeBot, PerplexityBot and Google-Extended in robots.txt, publish /llms.txt, and make key content readable without JavaScript.',
	local: 'Local SEO: LocalBusiness schema with name, address and phone (NAP) matching the page, plus a Google Maps embed or Google Business Profile link.',
	accessibility:
		'Accessibility: labels on every form input, accessible names on buttons and links, semantic landmarks (<header>, <nav>, <main>, <footer>), AA colour contrast.',
	trust: 'Trust: footer links to Privacy Policy, Terms, About and Contact, a current copyright year, and clear author or company details.',
	analytics:
		'Analytics: install GA4 (directly or through Google Tag Manager) once site-wide, add conversion events for leads, and add consent mode if you use ad pixels.',
	cro: 'Lead capture: a clear primary CTA above the fold, a short lead form (3–4 fields), click-to-call and WhatsApp links on mobile, and testimonials or reviews near CTAs.'
}

const STATUS_ORDER = { fail: 0, warn: 1, info: 2, pass: 3 } as const

/** Checks worth fixing (failed or needing work), worst and most important first. */
export function fixableChecks(report: AuditReport): CheckResult[] {
	return report.checks
		.filter((check) => check.status === 'fail' || check.status === 'warn')
		.sort((a, b) => {
			if (a.status !== b.status) {
				return STATUS_ORDER[a.status] - STATUS_ORDER[b.status]
			}

			return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || b.weight - a.weight
		})
}

export function categoryName(id: CategoryId): string {
	return CATEGORIES.find((category) => category.id === id)?.name ?? id
}

function formatDetails(details?: Detail[]): string {
	if (!details || details.length === 0) {
		return ''
	}

	const lines: string[] = []
	for (const detail of details) {
		if (detail.kind === 'code') {
			lines.push(`Code: ${detail.text}`)
		} else if (detail.kind === 'list') {
			const more = detail.items.length > 5 ? ` (+${detail.items.length - 5} more)` : ''
			lines.push(`Items: ${detail.items.slice(0, 5).join(', ')}${more}`)
		} else if (detail.kind === 'tags') {
			lines.push(`Tags: ${detail.items.map((tag) => tag.label).join(', ')}`)
		} else if (detail.kind === 'kv') {
			lines.push(detail.items.map(([key, value]) => `${key}: ${value}`).join(' | '))
		}
	}

	return lines.join('; ')
}

function formatIssue(check: CheckResult, index: number, includeDetails: boolean): string {
	const status = check.status === 'fail' ? 'FAILED' : 'NEEDS WORK'
	const lines = [
		`${index + 1}. [${categoryName(check.category)}] ${check.title}`,
		`   Status: ${status} · Priority: ${check.priority.toUpperCase()}`,
		`   Problem: ${check.summary}`,
		`   Fix: ${check.recommendation || 'Apply the best-practice fix for this check.'}`
	]
	const details = includeDetails ? formatDetails(check.details) : ''
	if (details) {
		lines.push(`   Evidence: ${details}`)
	}

	return lines.join('\n')
}

function section(title: string, body: string): string {
	return `## ${title}\n${body}`
}

/** The full prompt for the checks picked, shaped by the options. */
export function buildVibecodePrompt(
	report: AuditReport,
	checks: CheckResult[],
	options: VibecodeOptions
): string {
	const areas = CATEGORIES.length
	const failed = checks.filter((check) => check.status === 'fail').length
	const warned = checks.length - failed
	const parts: string[] = []

	parts.push(
		`# Task: fix ${checks.length} SEO & AI search issue${checks.length === 1 ? '' : 's'} on ${report.domain}`,
		[
			`Website: ${report.finalUrl}`,
			`Current Murasu Score: ${report.score}/100 (${report.grade}), from ${report.checks.length} checks across ${areas} areas.`,
			`Selected: ${failed} failed, ${warned} needing work.`
		].join('\n'),
		'You are an expert full-stack developer and technical SEO specialist. Fix the issues below in this project with focused, production-quality changes.'
	)

	const how = [
		`- ${STACK_INSTRUCTIONS[options.stack]}`,
		`- ${TOOL_INSTRUCTIONS[options.tool]}`,
		`- ${FORMAT_INSTRUCTIONS[options.format]}`
	]
	if (options.protectContent) {
		how.push(
			'- Do not rewrite visible copy, change the visual design or remove features. If a fix needs new wording (titles, descriptions, alt text), propose it and mark it for review.'
		)
	}
	if (options.stepByStep) {
		how.push(
			'- Fix one issue at a time. After each one, summarise what changed and wait for my go-ahead before starting the next.'
		)
	}
	parts.push(section('How to work', how.join('\n')))

	const issues =
		checks.length > 0
			? checks
					.map((check, index) => formatIssue(check, index, options.includeDetails))
					.join('\n\n')
			: 'No issues were selected.'
	parts.push(section('Issues to fix (in priority order)', issues))

	if (options.includeChecklist) {
		const picked = new Set(checks.map((check) => check.category))
		const rules = CATEGORIES.filter((category) => picked.has(category.id))
			.map((category) => CATEGORY_CHECKLIST[category.id])
			.filter((rule): rule is string => Boolean(rule))
		if (rules.length > 0) {
			parts.push(
				section('Best-practice checklist', rules.map((rule) => `- [ ] ${rule}`).join('\n'))
			)
		}
	}

	if (options.includeVerification && checks.length > 0) {
		const criteria = checks.map((check) => `- ${check.title}`).join('\n')
		parts.push(
			section(
				'Done when',
				`Re-auditing ${report.finalUrl} with the Murasu Score passes these checks:\n${criteria}\nNothing that passes today should start failing.`
			)
		)
	}

	const notes = options.notes.trim()
	if (notes) {
		parts.push(section('Extra instructions from the site owner', notes))
	}

	return `${parts.join('\n\n')}\n`
}
