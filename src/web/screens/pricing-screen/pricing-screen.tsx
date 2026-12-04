'use client'

import { memo, useState, type KeyboardEvent } from 'react'
import {
	AGENCY_FAQ,
	BUSINESS_FAQ,
	faqJsonLd,
	whatsappLink,
	type PricingAudience
} from '@shared/pricing'
import { BusinessPlans } from '@web/components/business-plans'
import { Icon } from '@web/components/icon'
import { PageHeader } from '@web/components/page-header'
import { TrackedLink } from '@web/components/tracked-link'
import { trackEvent } from '@web/lib/track'
import { AgencyPlans } from './components/agency-plans'
import { AudienceTab } from './components/audience-tab'
import { ComparisonTable } from './components/comparison-table'
import { MonthlyPlans } from './components/monthly-plans'
import { PricingFaq } from './components/pricing-faq'
import { AUDIENCES } from './pricing-screen.constants'
import type { PricingScreenProps } from './pricing-screen.types'

const PricingScreen = (props: PricingScreenProps) => {
	const { initialAudience, contactPhone, contactEmail } = props

	const [audience, setAudience] = useState<PricingAudience>(initialAudience)

	function handleAudienceSelect(next: PricingAudience) {
		if (next === audience) {
			return
		}

		setAudience(next)
		trackEvent('pricing_tab_switch', { tab: next })
		const url = new URL(window.location.href)
		if (next === 'agencies') {
			url.searchParams.set('for', 'agencies')
		} else {
			url.searchParams.delete('for')
		}
		window.history.replaceState(null, '', url)
	}

	function handleTabsKeyDown(e: KeyboardEvent<HTMLDivElement>) {
		if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') {
			return
		}

		e.preventDefault()
		const index = AUDIENCES.findIndex((option) => option.id === audience)
		const step = e.key === 'ArrowRight' ? 1 : -1
		const next = AUDIENCES[(index + step + AUDIENCES.length) % AUDIENCES.length]
		handleAudienceSelect(next.id)
		document.getElementById(`pricing-tab-${next.id}`)?.focus()
	}

	return (
		<div className="screen pricing-screen">
			<PageHeader
				eyebrow="Plans & pricing"
				title="Start free. Go as deep as you need."
				description="The Murasu Score is free forever. When you want expert help, choose how far you'd like us to take it."
			/>

			<div
				className="pricing-tabs"
				role="tablist"
				aria-label="Who the plans are for"
				onKeyDown={handleTabsKeyDown}
			>
				{AUDIENCES.map((option) => (
					<AudienceTab
						key={option.id}
						option={option}
						selected={option.id === audience}
						onSelect={handleAudienceSelect}
					/>
				))}
			</div>

			<div
				id="pricing-panel-businesses"
				role="tabpanel"
				aria-labelledby="pricing-tab-businesses"
				hidden={audience !== 'businesses'}
				className="pricing-panel"
			>
				<BusinessPlans contactPhone={contactPhone} />
				<MonthlyPlans contactPhone={contactPhone} />
				<ComparisonTable />
				<PricingFaq title="Questions about plans" items={BUSINESS_FAQ} />
			</div>

			<div
				id="pricing-panel-agencies"
				role="tabpanel"
				aria-labelledby="pricing-tab-agencies"
				hidden={audience !== 'agencies'}
				className="pricing-panel"
			>
				<AgencyPlans contactPhone={contactPhone} />
				<PricingFaq title="Questions about credits" items={AGENCY_FAQ} />
			</div>

			<script
				type="application/ld+json"
				// Both FAQs go in the schema, whichever tab is open.
				dangerouslySetInnerHTML={{
					__html: JSON.stringify(faqJsonLd([...BUSINESS_FAQ, ...AGENCY_FAQ]))
				}}
			/>

			<div className="services-bottom-card pricing-bottom-card">
				<div>
					<h3>Not sure which plan fits?</h3>
					<p className="muted">
						Message us on WhatsApp at +91 {contactPhone} or email {contactEmail}. We
						reply the same day.
					</p>
				</div>
				<div className="services-bottom-buttons">
					<TrackedLink
						href={whatsappLink(
							contactPhone,
							'Hi MIN MURASU, I have a question about your plans.'
						)}
						event="pricing_cta_help"
						external
						className="button button--accent"
					>
						<span>Chat on WhatsApp</span>
					</TrackedLink>
					<TrackedLink
						href={`mailto:${contactEmail}`}
						event="pricing_cta_email"
						className="button"
						external
					>
						<Icon name="mail" size={15} />
						<span>Email us</span>
					</TrackedLink>
				</div>
			</div>
		</div>
	)
}

export default memo(PricingScreen)
