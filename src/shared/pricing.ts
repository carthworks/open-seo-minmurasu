/**
 * Plans and prices for the Murasu Score. Edit prices, features and copy here: the homepage
 * pricing section and the /pricing page both read from this file.
 */

/** Turn on once Razorpay checkout and credit balances exist. Until then every CTA opens WhatsApp. */
export const PAYMENTS_ENABLED = false

export type PricingAudience = 'businesses' | 'agencies'

export interface BusinessPlan {
	id: 'free' | 'audit' | 'fix'
	eyebrow: string
	name: string
	/** Shown as the price: a number of rupees, or text such as "Free" or "Custom quote". */
	price: number | string
	/** Shown after a numeric price, such as "one-time". */
	priceSuffix?: string
	/** Prefix for a numeric price, such as "From". */
	pricePrefix?: string
	badge?: string
	highlight?: boolean
	features: string[]
	note?: string
	cta: PlanCta
}

export interface PlanCta {
	label: string
	/** An internal path, or omit it and give a WhatsApp message instead. */
	href?: string
	whatsappMessage?: string
	event: string
}

export interface MonthlyPlan {
	id: 'care' | 'growth' | 'full-stack'
	name: string
	description: string
}

export interface CreditPack {
	id: 'starter' | 'pro' | 'agency'
	name: string
	credits: number
	priceInr: number
	badge?: string
	audience: string
}

export interface ComparisonRow {
	label: string
	/** Free / Full Audit / Fix Package. */
	included: [boolean, boolean, boolean]
}

export interface FaqItem {
	question: string
	answer: string
}

export interface PurchaseAction {
	kind: 'whatsapp' | 'checkout'
	href: string
}

export const BUSINESS_PLANS: BusinessPlan[] = [
	{
		id: 'free',
		eyebrow: 'Starter',
		name: 'Free Murasu Score',
		price: 'Free',
		features: [
			'Overall grade + 12 area grades',
			'Top issues at a glance',
			'Results in about 15 seconds',
			'100% confidential'
		],
		cta: { label: 'Get my free Murasu Score', href: '/#audit-form', event: 'pricing_cta_free' }
	},
	{
		id: 'audit',
		eyebrow: 'Full audit + strategy call',
		name: 'Full Audit',
		price: 2999,
		pricePrefix: 'From',
		priceSuffix: 'one-time',
		badge: 'Most popular',
		highlight: true,
		features: [
			'Complete branded PDF report (all 95 checks)',
			'AI search visibility: ChatGPT, Gemini, Claude',
			'Competitor comparison',
			'Prioritised fix list + growth roadmap',
			'30–45 min walk-through call'
		],
		note: '100% of the audit fee is credited if you hire us to fix the issues.',
		cta: {
			label: 'Book the full audit',
			whatsappMessage:
				"Hi MIN MURASU, I'd like the Full Audit + Strategy Call for my website: ",
			event: 'pricing_cta_audit'
		}
	},
	{
		id: 'fix',
		eyebrow: 'Done for you',
		name: 'Fix Package',
		price: 'Custom quote',
		features: [
			'We fix everything flagged in your report',
			'Analytics, GA4/GTM, pixels & consent setup',
			'Lead forms, WhatsApp, click-to-call, social proof',
			'Schema, Google Maps, titles & on-page fixes',
			'Re-audit to show the improvement'
		],
		cta: {
			label: 'Get a quote',
			whatsappMessage: "Hi MIN MURASU, I'd like a quote to fix my website issues: ",
			event: 'pricing_cta_fix'
		}
	}
]

export const MONTHLY_PLANS: MonthlyPlan[] = [
	{ id: 'care', name: 'Care', description: 'Monthly re-audit, report and small fixes.' },
	{
		id: 'growth',
		name: 'Growth',
		description: 'SEO + GEO (AI search) + tracking and lead-capture optimisation.'
	},
	{ id: 'full-stack', name: 'Full Stack', description: 'Growth + Google/Meta Ads + content.' }
]

export const MONTHLY_PLANS_MESSAGE = "Hi MIN MURASU, I'd like to discuss a monthly growth plan."

export const COMPARISON_ROWS: ComparisonRow[] = [
	{ label: 'Overall + area grades', included: [true, true, true] },
	{ label: 'Full 95-check PDF report', included: [false, true, true] },
	{ label: 'AI visibility check', included: [false, true, true] },
	{ label: 'Competitor comparison', included: [false, true, true] },
	{ label: 'Walk-through call', included: [false, true, true] },
	{ label: 'We implement the fixes', included: [false, false, true] },
	{ label: 'Re-audit', included: [false, false, true] }
]

export const CREDIT_PACKS: CreditPack[] = [
	{
		id: 'starter',
		name: 'Starter',
		credits: 10,
		priceInr: 499,
		audience: 'Freelancers testing the waters'
	},
	{
		id: 'pro',
		name: 'Pro',
		credits: 50,
		priceInr: 1999,
		badge: 'Best value',
		audience: 'Freelancers and small agencies pitching weekly'
	},
	{
		id: 'agency',
		name: 'Agency',
		credits: 200,
		priceInr: 5999,
		audience: 'Agencies auditing at volume'
	}
]

export const CREDIT_UNLOCKS = [
	'Full 95-check branded PDF report',
	'LLM Visibility Scan (ChatGPT, Gemini, Claude)',
	'Competitor comparison',
	'VibeCode fix prompt (Cursor, Claude Code, v0, Antigravity)'
]

export const AGENCY_STEPS = [
	'Choose a pack and message us on WhatsApp',
	'Pay via UPI and receive your credits',
	'Run full audits and share branded reports with your clients'
]

export const AGENCY_WAITLIST_MESSAGE =
	'Hi MIN MURASU, please add me to the Agency Pro waitlist. Agency name: '

export const BUSINESS_FAQ: FaqItem[] = [
	{
		question: 'Is the Murasu Score really free?',
		answer: 'Yes. The automated score is free, with no card needed.'
	},
	{
		question: "What's the difference between the free score and the Full Audit?",
		answer: 'The free score shows your grades and top issues. The Full Audit is a complete expert-reviewed report with a competitor comparison, AI visibility and a walk-through call.'
	},
	{
		question: 'Is the audit fee refundable or adjustable?',
		answer: "It's fully credited towards the Fix Package if you go ahead within 30 days."
	},
	{
		question: 'How long until I see results?',
		answer: 'Quick fixes (analytics, forms, titles) apply in days. Rankings and AI visibility typically build over 2–3 months.'
	},
	{
		question: 'Is my data confidential?',
		answer: 'Yes, 100%. Reports are shared only with you.'
	}
]

export const AGENCY_FAQ: FaqItem[] = [
	{ question: 'Do credits expire?', answer: 'No. Credits never expire.' },
	{
		question: 'What does one credit cover?',
		answer: 'One full report for one URL, including the LLM visibility scan, competitor comparison and VibeCode prompt.'
	},
	{
		question: 'Can I put my own logo on reports?',
		answer: 'That comes with Agency Pro. Join the waitlist to hear first.'
	},
	{
		question: 'How do I pay?',
		answer: 'Via UPI or bank transfer after you message us. Online checkout is coming soon.'
	},
	{
		question: 'Can I resell the reports to my clients?',
		answer: 'Yes. You can use them in your client pitches and deliverables.'
	}
]

const inrFormatter = new Intl.NumberFormat('en-IN', {
	style: 'currency',
	currency: 'INR',
	maximumFractionDigits: 0
})

/** ₹2,999 style, with Indian digit grouping. */
export const formatInr = (amount: number): string => inrFormatter.format(amount)

/** What one report costs in a pack, rounded to the rupee. */
export const pricePerReport = (pack: CreditPack): number => Math.round(pack.priceInr / pack.credits)

/** A wa.me link for a phone number such as "9486772206" or "+91 94867 72206". */
export const whatsappLink = (phone: string, message: string): string => {
	const digits = phone.replace(/\D/g, '')
	const number = digits.length === 10 ? `91${digits}` : digits

	return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}

export const creditPackMessage = (pack: CreditPack): string =>
	`Hi MIN MURASU, I'd like to buy the ${pack.name} pack (${pack.credits} credits, ${formatInr(pack.priceInr)}). My name/agency: `

/**
 * How a credit pack is bought. Today that's a WhatsApp message; we take UPI and add the
 * credits by hand.
 */
export const getPurchaseAction = (pack: CreditPack, phone: string): PurchaseAction => {
	// TODO(payments): when PAYMENTS_ENABLED, return { kind: 'checkout', href: `/checkout/${pack.id}` }
	// and open Razorpay checkout there, crediting the buyer's balance on payment success.
	return { kind: 'whatsapp', href: whatsappLink(phone, creditPackMessage(pack)) }
}

/** schema.org FAQPage JSON-LD for a list of questions. */
export const faqJsonLd = (items: FaqItem[]) => ({
	'@context': 'https://schema.org',
	'@type': 'FAQPage',
	mainEntity: items.map((item) => ({
		'@type': 'Question',
		name: item.question,
		acceptedAnswer: { '@type': 'Answer', text: item.answer }
	}))
})
